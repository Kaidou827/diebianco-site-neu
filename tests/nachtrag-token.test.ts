import { test } from "node:test"
import assert from "node:assert/strict"
import { erzeugeNachtragToken, pruefeNachtragToken, NACHTRAG_GUELTIG_MS } from "../lib/nachtrag-token"

const S = "geheim"
test("Nachtrag-Schlüssel: gültig für die eigene Kontakt-ID", () => {
  const t = erzeugeNachtragToken("123", 1000, S)
  assert.ok(pruefeNachtragToken("123", t, 2000, S))
})
test("Nachtrag-Schlüssel: falsche ID, abgelaufen, verfälscht, ohne Geheimnis", () => {
  const t = erzeugeNachtragToken("123", 1000, S)
  assert.equal(pruefeNachtragToken("124", t, 2000, S), false)
  assert.equal(pruefeNachtragToken("123", t, 1000 + NACHTRAG_GUELTIG_MS + 1, S), false)
  assert.equal(pruefeNachtragToken("123", t.slice(0, -2) + "xx", 2000, S), false)
  assert.equal(pruefeNachtragToken("123", t, 2000, "anders"), false)
  assert.equal(erzeugeNachtragToken("123", 1000, ""), "")
})
