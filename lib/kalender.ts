/**
 * lib/kalender.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Video-Kalender 2027 für das Team (Seite /team/kalender, nicht öffentlich
 * verlinkt, mit PIN). Hier liegt die reine Logik: Prüfung der Einträge und
 * des PINs. Gespeichert wird in lib/kalender-speicher.ts.
 *
 * Arten:
 *   eintrag – Video-Idee, Drehtermin oder Sonstiges an einem Tag
 *   sperre  – Zeitraum, in dem nicht gedreht wird (Urlaub, geschlossen …)
 *   umsatz  – Umsatz eines Monats in Euro
 * ─────────────────────────────────────────────────────────────────────────
 */
import crypto from "node:crypto"

export type KalenderArt = "eintrag" | "sperre" | "umsatz"

export interface Eintrag { id: string; date: string; typ: "i" | "d" | "o"; text: string; look: string; st: number; t: number }
export interface Sperre { id: string; von: string; bis: string; grund: string; t: number }

const DATUM = /^20(26|27|28)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const MONAT = /^20(26|27|28)-(0[1-9]|1[0-2])$/
const ID = /^[a-z0-9]{6,24}$/

function text(x: unknown, max: number): string | null {
  if (typeof x !== "string") return null
  const s = x.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim()
  return s.length <= max ? s : null
}

/** Ein Eintrag aus dem Browser → geprüfter Eintrag oder null (pure). */
export function pruefeEintrag(x: unknown): Eintrag | null {
  if (!x || typeof x !== "object") return null
  const o = x as Record<string, unknown>
  const t = text(o.text, 1000), look = text(o.look ?? "", 200)
  if (typeof o.id !== "string" || !ID.test(o.id)) return null
  if (typeof o.date !== "string" || !DATUM.test(o.date)) return null
  if (o.typ !== "i" && o.typ !== "d" && o.typ !== "o") return null
  if (!t || look === null) return null
  const st = Number(o.st ?? 0)
  if (!Number.isInteger(st) || st < 0 || st > 3) return null
  const zeit = Number(o.t)
  return { id: o.id, date: o.date, typ: o.typ, text: t, look, st, t: Number.isFinite(zeit) ? zeit : Date.now() }
}

/** Eine Sperre aus dem Browser → geprüfte Sperre oder null (pure). „bis“ vor „von“ wird getauscht. */
export function pruefeSperre(x: unknown): Sperre | null {
  if (!x || typeof x !== "object") return null
  const o = x as Record<string, unknown>
  if (typeof o.id !== "string" || !ID.test(o.id)) return null
  if (typeof o.von !== "string" || !DATUM.test(o.von)) return null
  if (typeof o.bis !== "string" || !DATUM.test(o.bis)) return null
  const grund = text(o.grund, 80)
  if (!grund) return null
  const [von, bis] = o.von <= o.bis ? [o.von, o.bis] : [o.bis, o.von]
  const zeit = Number(o.t)
  return { id: o.id, von, bis, grund, t: Number.isFinite(zeit) ? zeit : Date.now() }
}

/** Monat und Umsatz prüfen; null als Wert heißt „löschen“ (pure). */
export function pruefeUmsatz(monat: unknown, wert: unknown): { monat: string; wert: number | null } | null {
  if (typeof monat !== "string" || !MONAT.test(monat)) return null
  if (wert === null) return { monat, wert: null }
  const n = Number(wert)
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000) return null
  return { monat, wert: Math.round(n * 100) / 100 }
}

export function pruefeId(id: unknown): string | null {
  return typeof id === "string" && ID.test(id) ? id : null
}

/** PIN vergleichen, ohne die Länge oder Teile über die Laufzeit zu verraten. Ohne eingestellten PIN ist alles zu. */
export function pinStimmt(eingabe: unknown, richtig: string | undefined): boolean {
  if (!richtig || richtig.length < 4 || typeof eingabe !== "string") return false
  const a = crypto.createHash("sha256").update(eingabe).digest()
  const b = crypto.createHash("sha256").update(richtig).digest()
  return crypto.timingSafeEqual(a, b)
}
