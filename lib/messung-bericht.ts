/**
 * lib/messung-bericht.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Macht aus den Tageszählern der anonymen Messung (lib/messung.ts) eine
 * lesbare Auswertung: Aufrufe, Herkunft, Scrolltiefe, Klicks und den
 * Formular-Trichter mit den Abbrüchen je Schritt. Reine Logik ohne Speicher
 * und ohne Versand (getestet in tests/messung.test.ts).
 * ─────────────────────────────────────────────────────────────────────────
 */

import type { EmailInhalt } from "./email-texts"
import { leseZaehlerFeld, FORMULAR_FELDER_REIHENFOLGE } from "./messung"

export interface FormularTrichter {
  gesehen: number
  start: number
  schritt2: number
  felder: Record<string, number>
  absenden: number
  erfolg: number
  fehler: Record<string, number>
}

export interface MessAuswertung {
  zeitraum: string
  aufrufe: number
  aufrufeJeSeite: Array<[string, number]>
  aufrufeJeQuelle: Array<[string, number]>
  aufrufeJeGeraet: Array<[string, number]>
  scroll50: number
  scroll90: number
  klicks: { anruf: number; whatsapp: number; termin: number }
  /** Anruf-Knöpfe je Ort: wie oft mindestens 1 Sekunde im Bild, wie oft geklickt. */
  anrufJeOrt: Array<[string, { gesehen: number; klicks: number }]>
  /** WhatsApp-Klicks je Ort (gleiche Orte wie die Anruf-Knöpfe). */
  whatsappJeOrt: Array<[string, number]>
  formular: FormularTrichter
  formularJeSeite: Array<[string, FormularTrichter]>
  formularJeQuelle: Array<[string, { start: number; erfolg: number }]>
  behandlungen: Array<[string, number]>
}

function leererTrichter(): FormularTrichter {
  return { gesehen: 0, start: 0, schritt2: 0, felder: {}, absenden: 0, erfolg: 0, fehler: {} }
}

function plus(ziel: Record<string, number>, name: string, n: number): void {
  ziel[name] = (ziel[name] || 0) + n
}

function sortiert(werte: Record<string, number>): Array<[string, number]> {
  return Object.entries(werte).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/** Zähler mehrerer Tage zu einem zusammenzählen (pure). */
export function summiereZaehler(tage: Array<Record<string, number>>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const tag of tage) for (const [feld, n] of Object.entries(tag)) plus(out, feld, n)
  return out
}

/** Rohzähler eines Zeitraums auswerten (pure). */
export function werteAus(zeitraum: string, zaehler: Record<string, number>): MessAuswertung {
  const jeSeite: Record<string, number> = {}
  const jeQuelle: Record<string, number> = {}
  const jeGeraet: Record<string, number> = {}
  const behandlungen: Record<string, number> = {}
  const trichterJeSeite: Record<string, FormularTrichter> = {}
  const quelleStartErfolg: Record<string, { start: number; erfolg: number }> = {}
  const gesamt = leererTrichter()
  const anrufOrte: Record<string, { gesehen: number; klicks: number }> = {}
  const waOrte: Record<string, number> = {}
  const anrufOrt = (ort: string) => (anrufOrte[ort || "ohne_angabe"] ||= { gesehen: 0, klicks: 0 })
  const a: MessAuswertung = {
    zeitraum,
    aufrufe: 0,
    aufrufeJeSeite: [],
    aufrufeJeQuelle: [],
    aufrufeJeGeraet: [],
    scroll50: 0,
    scroll90: 0,
    klicks: { anruf: 0, whatsapp: 0, termin: 0 },
    anrufJeOrt: [],
    whatsappJeOrt: [],
    formular: gesamt,
    formularJeSeite: [],
    formularJeQuelle: [],
    behandlungen: [],
  }

  for (const [feld, n] of Object.entries(zaehler)) {
    const d = leseZaehlerFeld(feld)
    if (!d || !Number.isFinite(n) || n <= 0) continue
    const seitenTrichter = () => (trichterJeSeite[d.seite] ||= leererTrichter())
    const quellenZeile = () => (quelleStartErfolg[d.quelle] ||= { start: 0, erfolg: 0 })

    switch (d.ereignis) {
      case "seitenaufruf":
        a.aufrufe += n
        plus(jeSeite, d.seite, n)
        plus(jeQuelle, d.quelle, n)
        plus(jeGeraet, d.geraet, n)
        break
      case "scroll_50":
        a.scroll50 += n
        break
      case "scroll_90":
        a.scroll90 += n
        break
      case "klick_anruf":
        a.klicks.anruf += n
        anrufOrt(d.detail).klicks += n
        break
      case "anruf_gesehen":
        anrufOrt(d.detail).gesehen += n
        break
      case "klick_whatsapp":
        a.klicks.whatsapp += n
        plus(waOrte, d.detail || "ohne_angabe", n)
        break
      case "klick_termin":
        a.klicks.termin += n
        break
      case "formular_gesehen":
        gesamt.gesehen += n
        seitenTrichter().gesehen += n
        break
      case "formular_start":
        gesamt.start += n
        seitenTrichter().start += n
        quellenZeile().start += n
        break
      case "formular_schritt2":
        gesamt.schritt2 += n
        seitenTrichter().schritt2 += n
        if (d.detail) plus(behandlungen, d.detail, n)
        break
      case "formular_feld":
        plus(gesamt.felder, d.detail, n)
        plus(seitenTrichter().felder, d.detail, n)
        break
      case "formular_absenden":
        gesamt.absenden += n
        seitenTrichter().absenden += n
        break
      case "formular_fehler":
        plus(gesamt.fehler, d.detail, n)
        plus(seitenTrichter().fehler, d.detail, n)
        break
      case "formular_erfolg":
        gesamt.erfolg += n
        seitenTrichter().erfolg += n
        quellenZeile().erfolg += n
        break
    }
  }

  a.aufrufeJeSeite = sortiert(jeSeite)
  a.aufrufeJeQuelle = sortiert(jeQuelle)
  a.aufrufeJeGeraet = sortiert(jeGeraet)
  a.behandlungen = sortiert(behandlungen)
  a.formularJeSeite = Object.entries(trichterJeSeite)
    .filter(([, t]) => t.start > 0 || t.erfolg > 0)
    .sort((x, y) => y[1].start - x[1].start || x[0].localeCompare(y[0]))
  a.whatsappJeOrt = sortiert(waOrte)
  a.anrufJeOrt = Object.entries(anrufOrte).sort((x, y) => y[1].gesehen - x[1].gesehen || y[1].klicks - x[1].klicks)
  a.formularJeQuelle = Object.entries(quelleStartErfolg).sort((x, y) => y[1].start - x[1].start)
  return a
}

const FELD_NAMEN: Record<string, string> = {
  firstname: "Name",
  lastname: "Nachname",
  phone: "Handynummer",
  email: "E-Mail",
  nachricht: "Nachricht (freiwillig)",
}
const ANRUF_ORT_NAMEN: Record<string, string> = {
  leiste: "feste Leiste unten",
  popup: "Hinweis-Fenster",
  hinweis: "„Jetzt erreichbar“ auf der Seite",
  formular: "im Formular",
  fussbereich: "Fußbereich",
  danke: "Danke-Seite",
  seite: "sonst auf der Seite",
  ohne_angabe: "ohne Ortsangabe (alte Version)",
}
const QUELLEN_NAMEN: Record<string, string> = {
  google_ads: "Google Ads",
  meta_ads: "Meta Ads",
  google: "Google (unbezahlt)",
  meta: "Facebook/Instagram",
  direkt: "Direkt",
  intern: "Innerhalb der Website neu geladen",
  sonstige: "Sonstige",
}
const FEHLER_NAMEN: Record<string, string> = {
  pflichtfeld: "Pflichtfeld leer",
  telefon: "Telefonnummer unvollständig",
  email: "E-Mail-Adresse ungültig",
  server: "Server lehnt ab",
  netz: "Senden fehlgeschlagen",
  mail_versand: "Salon-Mail fehlgeschlagen",
  hubspot: "HubSpot nicht erreichbar",
  adresse: "Adresse nicht gespeichert",
}

/** Warnzeilen, wenn auf dem Server etwas schiefging, das niemand sonst bemerkt (pure). */
export function warnzeilen(a: MessAuswertung): string[] {
  const z: string[] = []
  const mail = a.formular.fehler.mail_versand || 0
  const hs = a.formular.fehler.hubspot || 0
  if (mail > 0)
    z.push(`ACHTUNG: Bei ${mail} Anfrage(n) ging die Mail an den Salon nicht raus. In HubSpot unter „Aufgaben“ nachsehen.`)
  if (hs > 0)
    z.push(`ACHTUNG: Bei ${hs} Anfrage(n) war HubSpot nicht erreichbar. Diese Anfragen stehen nur in der Salon-Mail.`)
  return z
}

function prozent(teil: number, ganzes: number): string {
  if (ganzes <= 0) return "–"
  return `${Math.round((teil / ganzes) * 100)} %`
}

/**
 * Stufen des Formulars in der Reihenfolge, in der sie durchlaufen werden.
 * „Abbrüche" einer Stufe = so viele kamen bis hierher und nicht mehr zur nächsten.
 * Die Nachricht ist freiwillig und deshalb keine Stufe.
 */
export function trichterStufen(t: FormularTrichter): Array<{ name: string; anzahl: number; verloren: number | null }> {
  const stufen: Array<[string, number]> = [
    ["Formular gesehen", t.gesehen],
    ["Formular begonnen", t.start],
    // Seit 21.12.2026 hat das Formular nur noch Name und Handy; Nachname und E-Mail
    // wären immer 0 und würden falsche Abbrüche zeigen.
    ...FORMULAR_FELDER_REIHENFOLGE.filter((f) => f === "firstname" || f === "phone").map(
      (f) => [`Feld ${FELD_NAMEN[f]} begonnen`, t.felder[f] || 0] as [string, number],
    ),
    ["Absenden geklickt", t.absenden],
    ["Anfrage abgeschickt", t.erfolg],
  ]
  return stufen.map(([name, anzahl], i) => ({
    name,
    anzahl,
    verloren: i + 1 < stufen.length ? Math.max(0, anzahl - stufen[i + 1][1]) : null,
  }))
}

function zeilenFuer(a: MessAuswertung): string[] {
  const z: string[] = []
  const f = a.formular
  z.push(`Seitenaufrufe: ${a.aufrufe}`)
  if (a.aufrufeJeQuelle.length)
    z.push("  nach Herkunft: " + a.aufrufeJeQuelle.map(([q, n]) => `${QUELLEN_NAMEN[q] || q} ${n}`).join(", "))
  if (a.aufrufeJeGeraet.length)
    z.push("  nach Gerät: " + a.aufrufeJeGeraet.map(([g, n]) => `${g === "mobil" ? "Handy" : "Computer"} ${n}`).join(", "))
  if (a.aufrufeJeSeite.length) {
    z.push("  meistbesuchte Seiten:")
    for (const [seite, n] of a.aufrufeJeSeite.slice(0, 8)) z.push(`    ${seite}  ${n}`)
  }
  z.push(
    `Scrolltiefe: ${a.scroll50} bis zur Hälfte (${prozent(a.scroll50, a.aufrufe)}), ${a.scroll90} fast bis zum Ende (${prozent(a.scroll90, a.aufrufe)})`,
  )
  z.push(`Klicks: Anruf ${a.klicks.anruf}, WhatsApp ${a.klicks.whatsapp}, Richtung Formular ${a.klicks.termin}`)
  if (a.anrufJeOrt.length) {
    z.push("  Anruf-Knöpfe (gesehen = mind. 1 Sekunde im Bild / geklickt):")
    for (const [ort, w] of a.anrufJeOrt)
      z.push(`    ${ANRUF_ORT_NAMEN[ort] || ort}: ${w.gesehen} gesehen, ${w.klicks} geklickt`)
  }
  if (a.whatsappJeOrt.length)
    z.push(
      "  WhatsApp-Klicks nach Ort: " + a.whatsappJeOrt.map(([o, n]) => `${ANRUF_ORT_NAMEN[o] || o} ${n}`).join(", "),
    )
  z.push("")
  z.push(
    `Formular: ${f.start} begonnen, ${f.erfolg} abgeschickt, ${Math.max(0, f.start - f.erfolg)} abgebrochen (${prozent(Math.max(0, f.start - f.erfolg), f.start)} der begonnenen)`,
  )
  for (const s of trichterStufen(f)) {
    z.push(`  ${s.name}: ${s.anzahl}` + (s.verloren ? `  (danach ${s.verloren} weniger)` : ""))
  }
  z.push(`  Behandlung gewählt (Schritt 2 erreicht): ${f.schritt2}`)
  if (f.felder.email_nachtrag) z.push(`  E-Mail nach dem Absenden nachgetragen: ${f.felder.email_nachtrag}`)
  if (f.felder.adresse_schritt || f.felder.adresse_nachtrag)
    z.push(
      `  Adress-Schritt erreicht: ${f.felder.adresse_schritt || 0}, Adresse gespeichert: ${f.felder.adresse_nachtrag || 0}, „Lieber später": ${f.felder.adresse_spaeter || 0}`,
    )
  if (a.behandlungen.length) z.push("  gewählt: " + a.behandlungen.map(([b, n]) => `${b} ${n}`).join(", "))
  const fehler = Object.entries(f.fehler).filter(([, n]) => n > 0)
  if (fehler.length) z.push("  Fehlermeldungen: " + fehler.map(([k, n]) => `${FEHLER_NAMEN[k] || k} ${n}`).join(", "))
  if (a.formularJeSeite.length) {
    z.push("  je Seite:")
    for (const [seite, t] of a.formularJeSeite.slice(0, 8))
      z.push(`    ${seite}  ${t.start} begonnen, ${t.erfolg} abgeschickt`)
  }
  if (a.formularJeQuelle.length) {
    z.push("  je Herkunft:")
    for (const [q, t] of a.formularJeQuelle)
      z.push(`    ${QUELLEN_NAMEN[q] || q}  ${t.start} begonnen, ${t.erfolg} abgeschickt`)
  }
  return z
}

/** Betreff beginnt immer gleich, damit sich die Mails im Postfach finden lassen. */
export const MESSBERICHT_BETREFF = "Messung diebianco.de"

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/** Tägliche Mail mit den Zahlen von gestern und der letzten sieben Tage (pure). */
export function messBerichtMail(d: { gestern: MessAuswertung; woche: MessAuswertung }): EmailInhalt {
  const text = [
    `Anonyme Messung der Website, ohne Cookies. Gezählt werden Seitenaufrufe, nicht Personen.`,
    "",
    ...(warnzeilen(d.gestern).length ? [...warnzeilen(d.gestern), ""] : []),
    `GESTERN (${d.gestern.zeitraum})`,
    ...zeilenFuer(d.gestern),
    "",
    `LETZTE 7 TAGE (${d.woche.zeitraum})`,
    ...zeilenFuer(d.woche),
    "",
    "Lesehilfe: Jede Stufe zählt je geladenem Formular höchstens einmal. Wer mehrere Seiten öffnet, zählt mehrfach als Seitenaufruf.",
  ].join("\n")
  return {
    subject: `${MESSBERICHT_BETREFF}: ${d.gestern.zeitraum}${warnzeilen(d.gestern).length ? " – ACHTUNG Anfrage-Fehler" : ""}`,
    text,
    html: `<pre style="font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap">${esc(text)}</pre>`,
  }
}
