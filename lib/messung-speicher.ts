/**
 * lib/messung-speicher.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Tageszähler der anonymen Messung in einem Redis-Speicher (Upstash, über
 * dessen REST-Schnittstelle – kein zusätzliches Paket nötig).
 *
 * Je Tag ein Hash `messung:JJJJ-MM-TT`; jedes Feld ist ein Zähler
 * („ereignis|seite|quelle|geraet|detail", siehe lib/messung.ts). Es gibt keine
 * Einzeldatensätze, nur Summen. Die Tage laufen nach 400 Tagen von selbst ab.
 *
 * Zugangsdaten kommen aus der Umgebung. Vercel trägt sie selbst ein, sobald
 * im Projekt ein Redis-Speicher verbunden wird (KV_REST_API_URL/_TOKEN bzw.
 * UPSTASH_REDIS_REST_URL/_TOKEN). Ohne diese Werte ist die Messung aus:
 * Es wird nichts gezählt und nichts gesendet, die Website läuft unverändert.
 * ─────────────────────────────────────────────────────────────────────────
 */

const HALTBARKEIT_SEKUNDEN = 400 * 24 * 60 * 60

function zugang(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "")
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ""
  return url && token ? { url, token } : null
}

/** Ist ein Speicher verbunden? Auf Vercel zählt nur die echte Website, keine Vorschau. */
export function messungAktiv(): boolean {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false
  return zugang() !== null
}

function schluessel(tag: string): string {
  return `messung:${tag}`
}

async function redis(befehle: Array<Array<string | number>>): Promise<Array<{ result?: unknown; error?: string }>> {
  const z = zugang()
  if (!z) throw new Error("Kein Speicher für die Messung verbunden.")
  const res = await fetch(`${z.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${z.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(befehle),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`Speicher antwortet mit Status ${res.status}.`)
  return (await res.json()) as Array<{ result?: unknown; error?: string }>
}

/** Einen Tageszähler um 1 erhöhen. */
export async function erhoeheZaehler(tag: string, feld: string): Promise<void> {
  await redis([
    ["HINCRBY", schluessel(tag), feld, 1],
    ["EXPIRE", schluessel(tag), HALTBARKEIT_SEKUNDEN],
  ])
}

/** HGETALL-Antwort (Liste „Feld, Wert, Feld, Wert …" oder Objekt) → Zähler (pure). */
export function zaehlerAusAntwort(result: unknown): Record<string, number> {
  const out: Record<string, number> = {}
  if (Array.isArray(result)) {
    for (let i = 0; i + 1 < result.length; i += 2) {
      const n = Number(result[i + 1])
      if (Number.isFinite(n)) out[String(result[i])] = n
    }
  } else if (result && typeof result === "object") {
    for (const [feld, wert] of Object.entries(result as Record<string, unknown>)) {
      const n = Number(wert)
      if (Number.isFinite(n)) out[feld] = n
    }
  }
  return out
}

/** Alle Zähler mehrerer Tage lesen (Tag → Feld → Anzahl). Fehlende Tage sind leer. */
export async function leseTage(tage: string[]): Promise<Record<string, Record<string, number>>> {
  const antworten = await redis(tage.map((t) => ["HGETALL", schluessel(t)]))
  const out: Record<string, Record<string, number>> = {}
  tage.forEach((t, i) => {
    out[t] = zaehlerAusAntwort(antworten[i]?.result)
  })
  return out
}
