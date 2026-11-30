/**
 * lib/nutzerdaten.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Nutzerdaten für Googles „Erweiterte Conversions“ (Enhanced Conversions).
 * E-Mail und Telefon werden nach Googles Regeln normalisiert und im Browser
 * per SHA-256 gehasht. Nur die Hashes gehen in den dataLayer (Event
 * lead_form_success → GTM-Tag „Formular-Anfrage“). Klartext verlässt den
 * Browser hierüber nie. Nur bei Marketing-Einwilligung verwenden.
 * ─────────────────────────────────────────────────────────────────────────
 */

/** E-Mail: trimmen, klein schreiben (Google-Vorgabe). Ungültig → "". */
export function normalisiereEmail(email: string): string {
  const e = email.trim().toLowerCase()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ""
}

/** Telefon ins E.164-Format (Standard Deutschland). Ungültig → "". */
export function normalisiereTelefon(telefon: string): string {
  const roh = telefon.trim()
  let ziffern = roh.replace(/\D/g, "")
  if (!ziffern) return ""
  if (roh.startsWith("+")) {
    // schon international
  } else if (ziffern.startsWith("00")) {
    ziffern = ziffern.slice(2)
  } else if (ziffern.startsWith("0")) {
    ziffern = "49" + ziffern.slice(1)
  } else {
    ziffern = "49" + ziffern
  }
  return ziffern.length >= 8 && ziffern.length <= 15 ? "+" + ziffern : ""
}

async function sha256Hex(text: string): Promise<string> {
  const daten = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest("SHA-256", daten)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export interface GehashteNutzerdaten {
  sha256_email_address?: string
  sha256_phone_number?: string
}

/** Normalisiert und hasht E-Mail/Telefon. Leeres Objekt, wenn nichts Gültiges da ist. */
export async function hasheNutzerdaten(email: string, telefon: string): Promise<GehashteNutzerdaten> {
  const out: GehashteNutzerdaten = {}
  if (typeof crypto === "undefined" || !crypto.subtle) return out
  const e = normalisiereEmail(email)
  const t = normalisiereTelefon(telefon)
  if (e) out.sha256_email_address = await sha256Hex(e)
  if (t) out.sha256_phone_number = await sha256Hex(t)
  return out
}
