import { pruefeMessDaten, zaehlerFeld, tagBerlin, istBot } from "@/lib/messung"
import { messungAktiv, erhoeheZaehler } from "@/lib/messung-speicher"

/**
 * POST /api/messung – nimmt ein anonymes Zähl-Ereignis entgegen (lib/messung.ts).
 *
 * Gespeichert wird ausschließlich ein Tageszähler. Die Route liest weder
 * IP-Adresse noch Cookies, setzt keine Cookies und legt keinen Datensatz je
 * Besuch an. Die Browser-Kennung wird nur geprüft, um Suchmaschinen und
 * Prüf-Programme auszusortieren, und nicht gespeichert.
 * Antwort ist immer 204 – auch bei ungültigen Daten oder ausgeschalteter Messung.
 */
export const dynamic = "force-dynamic"

const LEER = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request): Promise<Response> {
  try {
    if (!messungAktiv()) return LEER()
    if (istBot(request.headers.get("user-agent") || "")) return LEER()

    // Nur Aufrufe von der eigenen Website zählen.
    const origin = request.headers.get("origin")
    const host = request.headers.get("host")
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) return LEER()
      } catch {
        return LEER()
      }
    }

    const text = await request.text()
    if (!text || text.length > 400) return LEER()
    const daten = pruefeMessDaten(JSON.parse(text))
    if (!daten) return LEER()

    await erhoeheZaehler(tagBerlin(new Date()), zaehlerFeld(daten))
  } catch (err) {
    // Die Zählung darf nie einen Fehler nach außen geben.
    console.warn("[messung] nicht gezählt:", err instanceof Error ? err.message : err)
  }
  return LEER()
}
