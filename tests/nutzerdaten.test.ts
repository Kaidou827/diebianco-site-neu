import { test } from "node:test"
import assert from "node:assert/strict"
import { normalisiereEmail, normalisiereTelefon, hasheNutzerdaten } from "../lib/nutzerdaten"

test("E-Mail wird getrimmt und klein geschrieben, Unsinn ergibt leer", () => {
  assert.equal(normalisiereEmail("  Anna.Muster@Example.DE "), "anna.muster@example.de")
  assert.equal(normalisiereEmail("keine-mail"), "")
})

test("Telefon wird nach E.164 (DE) umgewandelt", () => {
  assert.equal(normalisiereTelefon("0151 234 56789"), "+4915123456789")
  assert.equal(normalisiereTelefon("+49 (151) 234-56789"), "+4915123456789")
  assert.equal(normalisiereTelefon("0049 151 23456789"), "+4915123456789")
  assert.equal(normalisiereTelefon("+31 6 12345678"), "+31612345678")
  assert.equal(normalisiereTelefon("12"), "")
  assert.equal(normalisiereTelefon(""), "")
})

test("Hashes sind SHA-256 der normalisierten Werte", async () => {
  const h = await hasheNutzerdaten(" Test@Example.com", "0151 23456789")
  // sha256("test@example.com")
  assert.equal(h.sha256_email_address, "973dfe463ec85785f5f95af5ba3906eedb2d931c24e69824a89ea65dba4e813b")
  assert.match(h.sha256_phone_number ?? "", /^[0-9a-f]{64}$/)
  assert.deepEqual(await hasheNutzerdaten("x", ""), {})
})
