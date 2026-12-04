import { NextResponse } from "next/server"
import { cronAutorisiert, istDryRun } from "@/lib/cron/auth"
import { sendeMail } from "@/lib/mailer"
import { tagBerlin } from "@/lib/messung"
import { messungAktiv, leseTage } from "@/lib/messung-speicher"
import { werteAus, summiereZaehler, messBerichtMail } from "@/lib/messung-bericht"

/**
 * GET /api/cron/messung – täglicher Bericht der anonymen Messung (lib/messung.ts):
 * Zahlen von gestern und der letzten sieben Tage. Antwortet immer mit den Zahlen
 * als JSON; verschickt zusätzlich eine Mail an MESSUNG_MAIL_TO, wenn gesetzt.
 * ?dry=1 = nur Zahlen, kein Versand.
 */
export const dynamic = "force-dynamic"
export const maxDuration = 60

const TAG_MS = 24 * 60 * 60 * 1000

export async function GET(request: Request): Promise<Response> {
  if (!cronAutorisiert(request)) return NextResponse.json({ ok: false, message: "Nicht autorisiert." }, { status: 401 })
  if (!messungAktiv()) {
    return NextResponse.json({ ok: true, aktiv: false, hinweis: "Kein Speicher für die Messung verbunden." })
  }

  // Gestern und die sechs Tage davor, jeweils als Kalendertag in Europe/Berlin.
  const jetzt = Date.now()
  const tage = [1, 2, 3, 4, 5, 6, 7].map((n) => tagBerlin(new Date(jetzt - n * TAG_MS)))

  try {
    const roh = await leseTage(tage)
    const gestern = werteAus(tage[0], roh[tage[0]] || {})
    const woche = werteAus(`${tage[6]} bis ${tage[0]}`, summiereZaehler(tage.map((t) => roh[t] || {})))

    const empfaenger = (process.env.MESSUNG_MAIL_TO || "").split(/[;,]/).map((s) => s.trim()).filter(Boolean)
    let gesendet = false
    if (!istDryRun(request) && empfaenger.length > 0) {
      gesendet = await sendeMail({ to: empfaenger, inhalt: messBerichtMail({ gestern, woche }) })
    }
    return NextResponse.json({ ok: true, aktiv: true, gesendet, gestern, woche })
  } catch (err) {
    console.error("[messung] Bericht fehlgeschlagen:", err)
    return NextResponse.json({ ok: false, message: "Bericht konnte nicht erstellt werden." }, { status: 500 })
  }
}
