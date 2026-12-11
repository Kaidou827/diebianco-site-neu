import { test } from "node:test"
import assert from "node:assert/strict"
import { pruefeEintrag, pruefeSperre, pruefeUmsatz, pinStimmt, pruefeId } from "../lib/kalender"

test("Eintrag: gültige Idee wird angenommen, Text gekürzt um Leerraum", () => {
  const x = pruefeEintrag({ id: "abc123def", date: "2027-02-08", typ: "i", text: "  Karneval Glanz  ", look: "K18", st: 1, t: 5 })
  assert.deepEqual(x, { id: "abc123def", date: "2027-02-08", typ: "i", text: "Karneval Glanz", look: "K18", st: 1, t: 5 })
})

test("Eintrag: falsches Datum, Typ, leerer oder zu langer Text werden abgelehnt", () => {
  const ok = { id: "abc123def", date: "2027-02-08", typ: "i", text: "x", look: "", st: 0, t: 1 }
  assert.equal(pruefeEintrag({ ...ok, date: "2027-13-01" }), null)
  assert.equal(pruefeEintrag({ ...ok, typ: "z" }), null)
  assert.equal(pruefeEintrag({ ...ok, text: "   " }), null)
  assert.equal(pruefeEintrag({ ...ok, text: "a".repeat(1001) }), null)
  assert.equal(pruefeEintrag({ ...ok, st: 4 }), null)
  assert.equal(pruefeEintrag({ ...ok, id: "../x" }), null)
})

test("Sperre: von und bis werden bei Bedarf getauscht", () => {
  const s = pruefeSperre({ id: "abc123def", von: "2027-08-08", bis: "2027-07-26", grund: "Urlaub", t: 1 })
  assert.equal(s?.von, "2027-07-26")
  assert.equal(s?.bis, "2027-08-08")
  assert.equal(pruefeSperre({ id: "abc123def", von: "2027-08-08", bis: "2027-07-26", grund: "", t: 1 }), null)
})

test("Umsatz: Zahl, null zum Löschen, Unsinn abgelehnt", () => {
  assert.deepEqual(pruefeUmsatz("2027-03", 18500.456), { monat: "2027-03", wert: 18500.46 })
  assert.deepEqual(pruefeUmsatz("2027-03", null), { monat: "2027-03", wert: null })
  assert.equal(pruefeUmsatz("2027-3", 1), null)
  assert.equal(pruefeUmsatz("2027-03", -5), null)
  assert.equal(pruefeUmsatz("2027-03", "abc"), null)
})

test("PIN: nur der richtige, und ohne eingestellten PIN ist alles zu", () => {
  assert.equal(pinStimmt("4711", "4711"), true)
  assert.equal(pinStimmt("4712", "4711"), false)
  assert.equal(pinStimmt("4711", undefined), false)
  assert.equal(pinStimmt("", ""), false)
  assert.equal(pinStimmt(null, "4711"), false)
  assert.equal(pruefeId("abc123def"), "abc123def")
  assert.equal(pruefeId("x"), null)
})
