/**
 * lib/kalender-speicher.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Speicher des Video-Kalenders im selben Redis wie die anonyme Messung
 * (Upstash, REST, Zugang aus KV_REST_API_URL/_TOKEN). Drei Hashes:
 *   kalender:eintraege  id → JSON
 *   kalender:sperren    id → JSON
 *   kalender:umsatz     JJJJ-MM → Euro
 * Fehlversuche beim PIN zählt kalender:fehl:<Viertelstunde>.
 * ─────────────────────────────────────────────────────────────────────────
 */
import type { Eintrag, Sperre } from "./kalender"

const H = { eintrag: "kalender:eintraege", sperre: "kalender:sperren", umsatz: "kalender:umsatz" } as const

function zugang(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/+$/, "")
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ""
  return url && token ? { url, token } : null
}

export function kalenderSpeicherDa(): boolean {
  return zugang() !== null
}

async function redis(befehle: Array<Array<string | number>>): Promise<Array<{ result?: unknown; error?: string }>> {
  const z = zugang()
  if (!z) throw new Error("Kein Speicher verbunden.")
  const res = await fetch(`${z.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${z.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(befehle),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`Speicher antwortet mit Status ${res.status}.`)
  const out = (await res.json()) as Array<{ result?: unknown; error?: string }>
  const fehler = out.find((r) => r.error)
  if (fehler) throw new Error(`Speicher meldet: ${fehler.error}`)
  return out
}

function paare(result: unknown): Array<[string, string]> {
  if (Array.isArray(result)) {
    const out: Array<[string, string]> = []
    for (let i = 0; i + 1 < result.length; i += 2) out.push([String(result[i]), String(result[i + 1])])
    return out
  }
  if (result && typeof result === "object") return Object.entries(result as Record<string, unknown>).map(([k, v]) => [k, String(v)])
  return []
}

function json<T>(s: string): T | null {
  try { return JSON.parse(s) as T } catch { return null }
}

export async function leseKalender(): Promise<{ eintraege: Eintrag[]; sperren: Sperre[]; umsatz: Record<string, number> }> {
  const [e, s, u] = await redis([["HGETALL", H.eintrag], ["HGETALL", H.sperre], ["HGETALL", H.umsatz]])
  const umsatz: Record<string, number> = {}
  for (const [k, v] of paare(u?.result)) { const n = Number(v); if (Number.isFinite(n)) umsatz[k] = n }
  return {
    eintraege: paare(e?.result).map(([, v]) => json<Eintrag>(v)).filter((x): x is Eintrag => !!x),
    sperren: paare(s?.result).map(([, v]) => json<Sperre>(v)).filter((x): x is Sperre => !!x),
    umsatz,
  }
}

export async function setzeEintrag(x: Eintrag): Promise<void> { await redis([["HSET", H.eintrag, x.id, JSON.stringify(x)]]) }
export async function setzeSperre(x: Sperre): Promise<void> { await redis([["HSET", H.sperre, x.id, JSON.stringify(x)]]) }
export async function loesche(art: "eintrag" | "sperre", id: string): Promise<void> { await redis([["HDEL", H[art], id]]) }
export async function setzeUmsatz(monat: string, wert: number | null): Promise<void> {
  await redis([wert === null ? ["HDEL", H.umsatz, monat] : ["HSET", H.umsatz, monat, wert]])
}

/** Zu viele falsche PINs in dieser Viertelstunde? Zählt den Versuch mit, wenn `fehlversuch`. */
export async function pinGesperrt(fehlversuch: boolean): Promise<boolean> {
  const key = `kalender:fehl:${Math.floor(Date.now() / 900000)}`
  const r = fehlversuch ? await redis([["INCR", key], ["EXPIRE", key, 1800]]) : await redis([["GET", key]])
  return Number(r[0]?.result || 0) > 20
}
