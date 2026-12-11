import { pinStimmt, pruefeEintrag, pruefeSperre, pruefeUmsatz, pruefeId } from "@/lib/kalender"
import {
  kalenderSpeicherDa, leseKalender, setzeEintrag, setzeSperre, setzeUmsatz, loesche, pinGesperrt,
} from "@/lib/kalender-speicher"

/**
 * /api/kalender – Video-Kalender des Teams (Seite /team/kalender).
 * GET liest alles, POST ändert einen Eintrag, eine Sperre oder einen Umsatz.
 * Jede Anfrage braucht den PIN aus KALENDER_PIN im Kopf „x-kalender-pin“.
 * Ohne KALENDER_PIN oder ohne Speicher ist der Kalender zu (503).
 */
export const dynamic = "force-dynamic"

const KOPF = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
const antwort = (body: unknown, status = 200) => Response.json(body, { status, headers: KOPF })

async function zugang(request: Request): Promise<Response | null> {
  if (!process.env.KALENDER_PIN || !kalenderSpeicherDa()) return antwort({ fehler: "nicht_eingerichtet" }, 503)
  if (await pinGesperrt(false)) return antwort({ fehler: "gesperrt" }, 429)
  if (!pinStimmt(request.headers.get("x-kalender-pin"), process.env.KALENDER_PIN)) {
    await pinGesperrt(true)
    return antwort({ fehler: "pin" }, 401)
  }
  return null
}

export async function GET(request: Request): Promise<Response> {
  try {
    const nein = await zugang(request)
    if (nein) return nein
    return antwort(await leseKalender())
  } catch (err) {
    console.warn("[kalender] lesen:", err instanceof Error ? err.message : err)
    return antwort({ fehler: "speicher" }, 502)
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const nein = await zugang(request)
    if (nein) return nein
    const roh = await request.text()
    if (!roh || roh.length > 5000) return antwort({ fehler: "daten" }, 400)
    const b = JSON.parse(roh) as Record<string, unknown>
    if (b.art === "eintrag" && b.aktion === "setze") {
      const x = pruefeEintrag(b.daten); if (!x) return antwort({ fehler: "daten" }, 400)
      await setzeEintrag(x)
    } else if (b.art === "sperre" && b.aktion === "setze") {
      const x = pruefeSperre(b.daten); if (!x) return antwort({ fehler: "daten" }, 400)
      await setzeSperre(x)
    } else if ((b.art === "eintrag" || b.art === "sperre") && b.aktion === "loesche") {
      const id = pruefeId(b.id); if (!id) return antwort({ fehler: "daten" }, 400)
      await loesche(b.art, id)
    } else if (b.art === "umsatz" && b.aktion === "setze") {
      const u = pruefeUmsatz(b.monat, b.wert); if (!u) return antwort({ fehler: "daten" }, 400)
      await setzeUmsatz(u.monat, u.wert)
    } else return antwort({ fehler: "daten" }, 400)
    return antwort({ ok: true })
  } catch (err) {
    console.warn("[kalender] schreiben:", err instanceof Error ? err.message : err)
    return antwort({ fehler: "speicher" }, 502)
  }
}
