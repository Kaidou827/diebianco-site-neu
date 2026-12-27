import { test } from "node:test"
import assert from "node:assert/strict"
import {
  normalisiereSeite,
  pruefeMessDaten,
  zaehlerFeld,
  leseZaehlerFeld,
  bestimmeQuelle,
  tagBerlin,
  istBot,
} from "../lib/messung"
import { zaehlerAusAntwort } from "../lib/messung-speicher"
import { werteAus, summiereZaehler, trichterStufen, messBerichtMail, MESSBERICHT_BETREFF } from "../lib/messung-bericht"

test("Seite: bekannte Pfade bleiben, Parameter und Schrägstrich am Ende fallen weg", () => {
  assert.equal(normalisiereSeite("/"), "/")
  assert.equal(normalisiereSeite("/kontakt/"), "/kontakt")
  assert.equal(normalisiereSeite("/kontakt?behandlung=keratin&gclid=abc"), "/kontakt")
  assert.equal(normalisiereSeite("/dienstleistungen/blond-spezialisten"), "/dienstleistungen/blond-spezialisten")
  assert.equal(normalisiereSeite("/Blog/balayage-krefeld"), "/Blog/balayage-krefeld")
})

test("Seite: Unbekanntes, Überlanges und Auffälliges wird zu /sonstige", () => {
  assert.equal(normalisiereSeite("/admin"), "/sonstige")
  assert.equal(normalisiereSeite("kontakt"), "/sonstige")
  assert.equal(normalisiereSeite("/kontakt/a/b/c"), "/sonstige")
  assert.equal(normalisiereSeite("/kontakt/<script>"), "/sonstige")
  assert.equal(normalisiereSeite("/kontakt/max@example.com"), "/sonstige")
  assert.equal(normalisiereSeite("/kontakt/" + "a".repeat(90)), "/sonstige")
  assert.equal(normalisiereSeite(42), "/sonstige")
})

test("Prüfung: nur bekannte Ereignisse und Detail-Werte werden gezählt", () => {
  assert.equal(pruefeMessDaten(null), null)
  assert.equal(pruefeMessDaten({ e: "irgendwas", s: "/" }), null)
  assert.equal(pruefeMessDaten({ e: "formular_feld", s: "/kontakt", d: "passwort" }), null)
  assert.deepEqual(pruefeMessDaten({ e: "formular_feld", s: "/kontakt", q: "google_ads", g: "mobil", d: "phone" }), {
    ereignis: "formular_feld",
    seite: "/kontakt",
    quelle: "google_ads",
    geraet: "mobil",
    detail: "phone",
  })
})

test("Prüfung: freier Text im Detail kommt nie durch (keine Eingaben, keine Adressen)", () => {
  // Seitenaufruf trägt kein Detail – was auch immer mitgeschickt wird, fällt weg.
  assert.equal(pruefeMessDaten({ e: "seitenaufruf", s: "/", d: "Maria Muster 0174 1234567" })?.detail, "")
  // Behandlung nur als Kleinbuchstaben-Kürzel, sonst leer.
  assert.equal(pruefeMessDaten({ e: "formular_schritt2", s: "/kontakt", d: "grey_blending" })?.detail, "grey_blending")
  assert.equal(pruefeMessDaten({ e: "formular_schritt2", s: "/kontakt", d: "max@example.com" })?.detail, "")
  // Unbekannte Herkunft/Gerät werden auf die Standardwerte gesetzt.
  const d = pruefeMessDaten({ e: "seitenaufruf", s: "/", q: "geheim", g: "toaster" })
  assert.equal(d?.quelle, "sonstige")
  assert.equal(d?.geraet, "desktop")
})

test("Zählername lässt sich wieder lesen", () => {
  const d = pruefeMessDaten({ e: "formular_erfolg", s: "/friseur-krefeld", q: "meta", g: "mobil", d: "balayage" })!
  assert.equal(zaehlerFeld(d), "formular_erfolg|/friseur-krefeld|meta|mobil|balayage")
  assert.deepEqual(leseZaehlerFeld(zaehlerFeld(d)), d)
  assert.equal(leseZaehlerFeld("kaputt"), null)
})

test("Herkunft: Anzeigen, unbezahlte Suche, soziale Netzwerke, direkt, intern", () => {
  const host = "www.diebianco.de"
  assert.equal(bestimmeQuelle("?gclid=abc", "", host), "google_ads")
  assert.equal(bestimmeQuelle("?utm_source=google&utm_medium=cpc", "", host), "google_ads")
  assert.equal(bestimmeQuelle("?utm_source=facebook&utm_medium=paid", "", host), "meta_ads")
  assert.equal(bestimmeQuelle("?fbclid=xyz", "https://l.facebook.com/", host), "meta")
  assert.equal(bestimmeQuelle("", "https://www.instagram.com/", host), "meta")
  assert.equal(bestimmeQuelle("", "https://www.google.de/", host), "google")
  assert.equal(bestimmeQuelle("", "", host), "direkt")
  assert.equal(bestimmeQuelle("", "https://www.diebianco.de/behandlungen-preise", host), "intern")
  assert.equal(bestimmeQuelle("", "https://www.bing.com/search", host), "sonstige")
  assert.equal(bestimmeQuelle("?utm_source=newsletter", "", host), "sonstige")
})

test("Tag wird in deutscher Zeit bestimmt, nicht in UTC", () => {
  assert.equal(tagBerlin(new Date("2026-12-04T22:30:00Z")), "2026-12-04")
  assert.equal(tagBerlin(new Date("2026-12-04T23:30:00Z")), "2026-12-05")
  assert.equal(tagBerlin(new Date("2026-07-01T22:30:00Z")), "2026-07-02")
})

test("Suchmaschinen und Prüf-Programme zählen nicht", () => {
  assert.equal(istBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"), true)
  assert.equal(istBot("Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0"), true)
  assert.equal(istBot(""), true)
  assert.equal(
    istBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"),
    false,
  )
})

test("Speicher-Antwort: Liste und Objekt werden beide gelesen", () => {
  assert.deepEqual(zaehlerAusAntwort(["a", "3", "b", 2]), { a: 3, b: 2 })
  assert.deepEqual(zaehlerAusAntwort({ a: "5" }), { a: 5 })
  assert.deepEqual(zaehlerAusAntwort(null), {})
})

const beispielTag: Record<string, number> = {
  "seitenaufruf|/kontakt|google_ads|mobil|": 40,
  "seitenaufruf|/|direkt|desktop|": 10,
  "scroll_50|/kontakt|google_ads|mobil|": 20,
  "scroll_90|/kontakt|google_ads|mobil|": 5,
  "klick_anruf|/kontakt|google_ads|mobil|": 3,
  "klick_termin|/|direkt|desktop|": 4,
  "formular_gesehen|/kontakt|google_ads|mobil|": 35,
  "formular_start|/kontakt|google_ads|mobil|behandlung": 12,
  "formular_schritt2|/kontakt|google_ads|mobil|balayage": 7,
  "formular_schritt2|/kontakt|google_ads|mobil|keratin": 5,
  "formular_feld|/kontakt|google_ads|mobil|firstname": 9,
  "formular_feld|/kontakt|google_ads|mobil|lastname": 8,
  "formular_feld|/kontakt|google_ads|mobil|phone": 6,
  "formular_feld|/kontakt|google_ads|mobil|email": 5,
  "formular_absenden|/kontakt|google_ads|mobil|": 4,
  "formular_fehler|/kontakt|google_ads|mobil|telefon": 1,
  "formular_erfolg|/kontakt|google_ads|mobil|balayage": 3,
  "unlesbar": 99,
}

test("Auswertung: Aufrufe, Klicks und Formular-Trichter", () => {
  const a = werteAus("2026-12-04", beispielTag)
  assert.equal(a.aufrufe, 50)
  assert.deepEqual(a.aufrufeJeSeite, [["/kontakt", 40], ["/", 10]])
  assert.deepEqual(a.aufrufeJeQuelle, [["google_ads", 40], ["direkt", 10]])
  assert.equal(a.scroll50, 20)
  assert.deepEqual(a.klicks, { anruf: 3, whatsapp: 0, termin: 4 })
  assert.equal(a.formular.start, 12)
  assert.equal(a.formular.schritt2, 12)
  assert.equal(a.formular.erfolg, 3)
  assert.deepEqual(a.behandlungen, [["balayage", 7], ["keratin", 5]])
  assert.deepEqual(a.formularJeQuelle, [["google_ads", { start: 12, erfolg: 3 }]])
})

test("Abbrüche je Stufe: wie viele kamen bis hierher und nicht weiter", () => {
  const stufen = trichterStufen(werteAus("2026-12-04", beispielTag).formular)
  const alsText = stufen.map((s) => `${s.name}=${s.anzahl}/${s.verloren}`)
  assert.deepEqual(alsText, [
    "Formular gesehen=35/23",
    "Formular begonnen=12/3",
    "Feld Name begonnen=9/3",
    "Feld Handynummer begonnen=6/2",
    "Absenden geklickt=4/1",
    "Anfrage abgeschickt=3/null",
  ])
})

test("Mehrere Tage werden zusammengezählt", () => {
  const summe = summiereZaehler([beispielTag, beispielTag, {}])
  assert.equal(werteAus("Woche", summe).aufrufe, 100)
  assert.equal(werteAus("Woche", summe).formular.erfolg, 6)
})

test("Bericht-Mail: fester Betreff-Anfang, Zahlen im Text, leerer Tag bricht nicht", () => {
  const voll = werteAus("2026-12-04", beispielTag)
  const leer = werteAus("2026-12-03", {})
  const mail = messBerichtMail({ gestern: voll, woche: voll })
  assert.ok(mail.subject.startsWith(MESSBERICHT_BETREFF))
  assert.match(mail.text, /Seitenaufrufe: 50/)
  assert.match(mail.text, /Formular: 12 begonnen, 3 abgeschickt, 9 abgebrochen \(75 % der begonnenen\)/)
  assert.doesNotMatch(mail.html, /<script/)
  assert.match(messBerichtMail({ gestern: leer, woche: leer }).text, /Seitenaufrufe: 0/)
})

test("Bericht-Mail: Server-Fehler bei Anfragen stehen ganz oben und im Betreff", () => {
  const gestern = werteAus("2026-12-09", {
    "formular_erfolg|/kontakt|meta_ads|mobil|keratin": 2,
    "formular_fehler|/kontakt|meta_ads|mobil|mail_versand": 1,
  })
  const woche = werteAus("2026-12-03 bis 2026-12-09", {})
  const mail = messBerichtMail({ gestern, woche })
  assert.ok(mail.subject.startsWith(`${MESSBERICHT_BETREFF}: 2026-12-09`))
  assert.ok(mail.subject.includes("ACHTUNG"))
  assert.ok(mail.text.split("\n")[2].startsWith("ACHTUNG: Bei 1 Anfrage(n) ging die Mail an den Salon nicht raus"))
  assert.ok(mail.text.includes("Salon-Mail fehlgeschlagen 1"))
})

test("Bericht-Mail: ohne Server-Fehler kein ACHTUNG", () => {
  const leer = werteAus("2026-12-09", { "formular_erfolg|/kontakt|meta_ads|mobil|keratin": 1 })
  const mail = messBerichtMail({ gestern: leer, woche: leer })
  assert.equal(mail.subject, `${MESSBERICHT_BETREFF}: 2026-12-09`)
  assert.ok(!mail.text.includes("ACHTUNG"))
})

test("Prüfung: neue Fehlerarten werden angenommen", () => {
  for (const d of ["email", "mail_versand", "hubspot"]) {
    assert.ok(pruefeMessDaten({ e: "formular_fehler", s: "/kontakt", q: "meta_ads", g: "mobil", d }))
  }
})

test("pruefeMessDaten: E-Mail-Nachtrag ist ein gültiges Feld-Detail", () => {
  const d = pruefeMessDaten({ e: "formular_feld", s: "/kontakt/danke", q: "meta", g: "mobil", d: "email_nachtrag" })
  assert.ok(d)
  assert.equal(pruefeMessDaten({ e: "formular_feld", s: "/kontakt", q: "meta", g: "mobil", d: "irgendwas" }), null)
})

test("Anruf-Knöpfe: Ort als Detail, Auswertung je Ort", () => {
  assert.ok(pruefeMessDaten({ e: "anruf_gesehen", s: "/kontakt", q: "meta_ads", g: "mobil", d: "leiste" }))
  assert.ok(pruefeMessDaten({ e: "klick_anruf", s: "/kontakt", q: "meta_ads", g: "mobil", d: "" }))
  assert.equal(pruefeMessDaten({ e: "klick_anruf", s: "/kontakt", q: "meta_ads", g: "mobil", d: "quatsch" }), null)
  const a = werteAus("2026-12-21", {
    "anruf_gesehen|/kontakt|meta_ads|mobil|leiste": 40,
    "klick_anruf|/kontakt|meta_ads|mobil|leiste": 2,
    "anruf_gesehen|/|google|mobil|fussbereich": 5,
    "klick_anruf|/|google|mobil|": 1,
  })
  assert.equal(a.klicks.anruf, 3)
  assert.deepEqual(a.anrufJeOrt[0], ["leiste", { gesehen: 40, klicks: 2 }])
  assert.deepEqual(Object.fromEntries(a.anrufJeOrt).ohne_angabe, { gesehen: 0, klicks: 1 })
})

test("Auswertung: WhatsApp-Klicks je Ort", () => {
  const a = werteAus("2026-12-28", {
    "klick_whatsapp|/kontakt|meta_ads|mobil|formular": 4,
    "klick_whatsapp|/kontakt|meta_ads|mobil|leiste": 1,
    "klick_whatsapp|/kontakt|meta_ads|mobil": 2,
  })
  assert.equal(a.klicks.whatsapp, 7)
  assert.deepEqual(a.whatsappJeOrt, [["formular", 4], ["ohne_angabe", 2], ["leiste", 1]])
})
