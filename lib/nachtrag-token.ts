/**
 * lib/nachtrag-token.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Kurzlebiger Schlüssel für freiwillige Angaben nach dem Absenden (E-Mail,
 * Adresse). Welle 1 gibt ihn zusammen mit der Kontakt-ID zurück; Welle 3 nimmt
 * Angaben nur mit gültigem Schlüssel an. So kann niemand über eine fremde
 * Kontakt-ID Daten ändern oder Mails auslösen. Gültig 60 Minuten.
 * ─────────────────────────────────────────────────────────────────────────
 */

import { createHmac, timingSafeEqual } from "node:crypto"

export const NACHTRAG_GUELTIG_MS = 60 * 60 * 1000

function geheimnis(): string {
  return process.env.NACHTRAG_SECRET || process.env.HUBSPOT_PRIVATE_APP_TOKEN || ""
}

function signatur(contactId: string, zeitMs: number, schluessel: string): string {
  return createHmac("sha256", schluessel).update(`nachtrag|${contactId}|${zeitMs}`).digest("base64url")
}

/** Schlüssel erzeugen (leer, wenn kein Geheimnis eingerichtet ist). */
export function erzeugeNachtragToken(contactId: string, jetztMs = Date.now(), schluessel = geheimnis()): string {
  if (!schluessel || !contactId) return ""
  return `${jetztMs}.${signatur(contactId, jetztMs, schluessel)}`
}

/** Schlüssel prüfen: passt zur Kontakt-ID und ist nicht älter als 60 Minuten. */
export function pruefeNachtragToken(
  contactId: string,
  token: string,
  jetztMs = Date.now(),
  schluessel = geheimnis(),
): boolean {
  if (!schluessel || !contactId || typeof token !== "string") return false
  const [zeitText, sig] = token.split(".")
  const zeitMs = Number(zeitText)
  if (!Number.isFinite(zeitMs) || !sig) return false
  if (jetztMs - zeitMs > NACHTRAG_GUELTIG_MS || zeitMs - jetztMs > 60_000) return false
  const soll = Buffer.from(signatur(contactId, zeitMs, schluessel))
  const ist = Buffer.from(sig)
  return soll.length === ist.length && timingSafeEqual(soll, ist)
}
