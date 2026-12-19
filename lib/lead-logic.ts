/**
 * lib/lead-logic.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Reine, framework-freie Ableitungen für die Lead-Automatisierung.
 * BEWUSST ohne Next/React/HubSpot-Import, damit dieselbe Logik von
 *   - app/api/anfrage/route.ts   (Backend, setzt die HubSpot-Properties)
 *   - components/AnfrageFormular  (Frontend, später für Anzeige)
 *   - tests/*                     (Unit-Tests)
 * genutzt werden kann.
 *
 * Die HubSpot-internen Optionswerte sind hier die Quelle der Wahrheit
 * (müssen exakt den Property-Optionen im Portal 146440145 entsprechen).
 * ─────────────────────────────────────────────────────────────────────────
 */

// ── Behandlungen ────────────────────────────────────────────────────────────
export type Behandlung =
  | "schnitt_styling"
  | "straehnen_blondierung"
  | "balayage"
  | "grey_blending"
  | "farbe_ansatz"
  | "keratin"
  | "beratungsgespraech"
  | "weiss_ich_noch_nicht"

export type Prioritaet = "hoch" | "mittel" | "niedrig"
export type LeadQualitaet = "heiss" | "warm" | "kalt"

/**
 * Lead-Status intern. Union bewusst erweiterbar vorgesehen:
 * "erschienen" | "nicht_erschienen" | "archiv" kommen später dazu.
 */
export type LeadStatusIntern =
  | "neu"
  | "kontaktiert"
  | "nicht_erreicht"
  | "termin_vereinbart"
  | "kein_interesse"
  | "spaeter"
  | "erschienen"
  | "nicht_erschienen"
  | "archiv"

/** Deutsche Anzeige-Labels der Behandlungen (Mails, Aufgaben). */
export const BEHANDLUNG_LABEL: Record<Behandlung, string> = {
  schnitt_styling: "Schnitt & Styling",
  straehnen_blondierung: "Strähnen / Blondierung",
  balayage: "Balayage",
  grey_blending: "Grey Blending",
  farbe_ansatz: "Farbe / Ansatz",
  keratin: "Keratin",
  beratungsgespraech: "Beratungsgespräch",
  weiss_ich_noch_nicht: "Weiß ich noch nicht",
}

/** Deutsche Anzeige-Labels der Wunschzeiträume. */
export const ZEITRAUM_LABEL: Record<string, string> = {
  vormittags: "Vormittags",
  nachmittags: "Nachmittags",
  samstag: "Samstag",
  egal: "Egal",
}

const PRIORITAET_HOCH = new Set<Behandlung>([
  "grey_blending",
  "balayage",
  "keratin",
  "straehnen_blondierung",
])
const PRIORITAET_MITTEL = new Set<Behandlung>(["farbe_ansatz", "beratungsgespraech"])

// Umsatz-Proxy je Behandlung (ab-Preise aus PR #15). Default 60 für Unbekanntes.
const LEAD_WERT: Record<Behandlung, number> = {
  schnitt_styling: 95,
  farbe_ansatz: 80,
  straehnen_blondierung: 150,
  balayage: 390,
  grey_blending: 390,
  keratin: 300,
  beratungsgespraech: 95,
  weiss_ich_noch_nicht: 95,
}

function istBehandlung(wert: string): wert is Behandlung {
  return wert in BEHANDLUNG_LABEL
}

/** Lesbares Behandlungs-Label; unbekannte Werte werden unverändert zurückgegeben. */
export function behandlungLabel(wert: string): string {
  return istBehandlung(wert) ? BEHANDLUNG_LABEL[wert] : wert || "—"
}

/** Lesbares Zeitraum-Label; leer → "". */
export function zeitraumLabel(wert: string): string {
  return wert ? ZEITRAUM_LABEL[wert] ?? wert : ""
}

/** WhatsApp-Wunsch als "Ja" / "Nein" für Aufgabe & Mail (leer → ""). */
export function whatsappLabel(wert: string): string {
  if (wert === "ja_gerne") return "Ja"
  if (wert === "lieber_anrufen") return "Nein"
  return ""
}

/** Herkunft einer Anfrage, lesbar für Salon-Mail und Rückruf-Aufgabe. */
export interface AnfrageHerkunft {
  /** Eine Zeile: Seite · utm: Quelle/Medium/Kampagne[/Anzeige] · fbclid: ja|nein. */
  quelle: string
  /** Name der Anzeige (utm_content), leer wenn keine Anzeige erkennbar ist. */
  anzeige: string
}

/** URL-Werte kommen von außen: Steuerzeichen raus, Länge begrenzen. */
function herkunftWert(wert: unknown): string {
  return String(wert ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, 80)
}

/**
 * Baut aus Formularseite + Kampagnen-Attribution die Herkunfts-Zeile, damit im
 * Salon sofort sichtbar ist, über welche Seite und welche Anzeige eine Anfrage
 * kam (z. B. `keratin_video2`). Enthält keine personenbezogenen Daten: Klick-IDs
 * werden nur als ja/nein ausgegeben.
 */
export function anfrageHerkunft(quelleSeite: string, tracking: Record<string, unknown>): AnfrageHerkunft {
  const seite = herkunftWert(quelleSeite) || "/kontakt"
  const quelleUtm = herkunftWert(tracking.utm_source)
  const medium = herkunftWert(tracking.utm_medium)
  const kampagne = herkunftWert(tracking.utm_campaign)
  const anzeige = herkunftWert(tracking.utm_content)
  const fbclid = Boolean(herkunftWert(tracking.fbclid))
  const googleKlick = ["gclid", "gbraid", "wbraid"].some((k) => Boolean(herkunftWert(tracking[k])))

  if (!quelleUtm && !medium && !kampagne && !anzeige && !fbclid && !googleKlick) {
    return { quelle: `${seite} · keine Kampagnen-Daten`, anzeige: "" }
  }
  const quelle =
    `${seite} · utm: ${quelleUtm || "-"}/${medium || "-"}/${kampagne || "-"}` +
    `${anzeige ? "/" + anzeige : ""} · fbclid: ${fbclid ? "ja" : "nein"}` +
    `${googleKlick ? " · Google-Klick: ja" : ""}`
  return { quelle, anzeige }
}

/**
 * Priorität aus der Wunsch-Behandlung.
 *  hoch  = Grey Blending, Balayage, Keratin, Strähnen/Blondierung
 *  mittel = Farbe/Ansatz, Beratungsgespräch
 *  niedrig = Schnitt & Styling, Weiß ich noch nicht (Default für Unbekanntes)
 */
export function prioritaetFuerBehandlung(wert: string): Prioritaet {
  if (istBehandlung(wert)) {
    if (PRIORITAET_HOCH.has(wert)) return "hoch"
    if (PRIORITAET_MITTEL.has(wert)) return "mittel"
  }
  return "niedrig"
}

/** Grober Umsatz-Proxy in Euro aus der Wunsch-Behandlung (Default 60). */
export function leadWertProxy(wert: string): number {
  return istBehandlung(wert) ? LEAD_WERT[wert] : 60
}

/**
 * Lead-Qualität:
 *  heiss = Priorität "hoch" UND ein Wunschzeitraum ist gesetzt und ≠ "egal"
 *  warm  = sonst
 *  kalt  = wird ausschließlich manuell im CRM vergeben (nie automatisch).
 */
export function leadQualitaet(prioritaet: Prioritaet, wunschzeitraum: string): LeadQualitaet {
  const z = (wunschzeitraum || "").trim()
  if (prioritaet === "hoch" && z && z !== "egal") return "heiss"
  return "warm"
}

/**
 * Trennt einen Namen aus EINEM Feld („Vor- und Nachname") in Vor- und Nachname.
 * Der Nachname ist das letzte Wort, alles davor der Vorname („Anna Maria Schulz"
 * → „Anna Maria" / „Schulz"). Ein einzelnes Wort bleibt Vorname ohne Nachname.
 * Kommt ein eigener Nachname mit (ältere Formulare), bleibt alles unverändert.
 */
export function trenneName(vorname: string, nachname = ""): { firstname: string; lastname: string } {
  const v = vorname.trim().replace(/\s+/g, " ")
  const n = nachname.trim().replace(/\s+/g, " ")
  if (n) return { firstname: v, lastname: n }
  const teile = v.split(" ").filter(Boolean)
  if (teile.length < 2) return { firstname: v, lastname: "" }
  return { firstname: teile.slice(0, -1).join(" "), lastname: teile[teile.length - 1] }
}

/**
 * Deutsche Telefonnummer nach E.164 normalisieren.
 *   "0174 3091973"        -> "+491743091973"
 *   "+49 174 3091973"     -> "+491743091973"
 *   "0049 174 309 19 73"  -> "+491743091973"
 * Enthält der Input ein führendes "+", wird die Ländervorwahl unverändert
 * übernommen (auch nicht-deutsche Nummern). Ohne erkennbare Vorwahl wird
 * "+49" angenommen.
 */
export function normalisiereTelefonE164(raw: string): string {
  if (!raw) return ""
  const hatPlus = raw.trim().startsWith("+")
  const ziffern = raw.replace(/\D/g, "")
  if (!ziffern) return ""
  let e164: string
  if (hatPlus) e164 = "+" + ziffern
  else if (ziffern.startsWith("00")) e164 = "+" + ziffern.slice(2)
  else if (ziffern.startsWith("0")) e164 = "+49" + ziffern.slice(1)
  else if (ziffern.startsWith("49")) e164 = "+" + ziffern
  else e164 = "+49" + ziffern
  return bereinigeDeutscheVorwahl(e164)
}

/**
 * Häufige Tippfehler nach „+49" korrigieren (pure):
 *   "+49 0174 …"   → die 0 der Vorwahl fällt weg
 *   "+49 49 174 …" → doppelte 49 fällt weg, aber nur wenn die Nummer sonst
 *                    länger als eine deutsche Rufnummer wäre (max. 11 Ziffern
 *                    nach +49), damit echte Vorwahlen wie 0491 (Leer) bleiben.
 */
function bereinigeDeutscheVorwahl(e164: string): string {
  if (!e164.startsWith("+49")) return e164
  let national = e164.slice(3)
  while (national.startsWith("0")) national = national.slice(1)
  if (national.startsWith("49") && national.length > 11) national = national.slice(2)
  while (national.startsWith("0")) national = national.slice(1)
  return "+49" + national
}

export type TelefonPruefung = { ok: true; e164: string } | { ok: false; e164: string; grund: "leer" | "zu_kurz" | "zu_lang" }

/**
 * Ist die Telefonnummer plausibel genug, dass Teresa sie anrufen kann? (pure)
 *   Deutsche Handynummern (015x/016x/017x): 10–11 Ziffern nach +49.
 *   Andere deutsche Nummern: 6–11 Ziffern nach +49.
 *   Ausland: 8–15 Ziffern insgesamt.
 */
export function pruefeTelefon(raw: string): TelefonPruefung {
  const e164 = normalisiereTelefonE164(raw)
  if (!e164) return { ok: false, e164, grund: "leer" }
  const ziffern = e164.slice(1)
  if (e164.startsWith("+49")) {
    const national = ziffern.slice(2)
    const istHandy = /^1[5-7]/.test(national)
    const min = istHandy ? 10 : 6
    if (national.length < min) return { ok: false, e164, grund: "zu_kurz" }
    if (national.length > 11) return { ok: false, e164, grund: "zu_lang" }
    return { ok: true, e164 }
  }
  if (ziffern.length < 8) return { ok: false, e164, grund: "zu_kurz" }
  if (ziffern.length > 15) return { ok: false, e164, grund: "zu_lang" }
  return { ok: true, e164 }
}

// ── Fälligkeit der Rückruf-Aufgabe (immer Europe/Berlin) ────────────────────
// Das HubSpot-Portal steht auf US/Eastern → NIE die lokale Serverzeit verwenden.
// Alle Wanduhr-Zeiten werden explizit für Europe/Berlin berechnet.
const BERLIN = "Europe/Berlin"
const MS_PRO_TAG = 24 * 60 * 60 * 1000

/** Berlin-UTC-Offset (Minuten, z. B. 120 im Sommer) für einen Instant. */
function berlinOffsetMin(ms: number): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: BERLIN,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).formatToParts(new Date(ms))
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value)
  let hh = g("hour"); if (hh === 24) hh = 0
  const alsUtc = Date.UTC(g("year"), g("month") - 1, g("day"), hh, g("minute"), g("second"))
  return Math.round((alsUtc - ms) / 60000)
}

/** Berlin-Wanduhrzeit (Jahr/Monat/Tag Stunde:Minute) → Epoch-ms. */
function berlinZuMs(y: number, mo: number, d: number, h: number, mi: number): number {
  const grob = Date.UTC(y, mo - 1, d, h, mi, 0)
  return grob - berlinOffsetMin(grob) * 60000
}

/** Berlin-Komponenten eines Instants. dow: 1 = Montag … 7 = Sonntag. */
function berlinTeile(ms: number): { y: number; mo: number; d: number; dow: number; min: number } {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: BERLIN, weekday: "short",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date(ms))
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? ""
  const dowMap: Record<string, number> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }
  let hh = Number(g("hour")); if (hh === 24) hh = 0
  return {
    y: Number(g("year")), mo: Number(g("month")), d: Number(g("day")),
    dow: dowMap[g("weekday")] ?? 1, min: hh * 60 + Number(g("minute")),
  }
}

/**
 * Fälligkeit (Epoch-ms) der Rückruf-Aufgabe:
 *   - Mo–Fr, Eingang vor 15:00 (Berlin) → heute 17:00
 *   - Sa, Eingang vor 12:00 → heute 13:00
 *   - sonst (Sa ab 12:00, So, Mo–Fr ab 15:00) → nächster Werktag 09:00
 *     (ab morgen; Sonntag wird übersprungen, Samstag zählt → Fr 16:00 → Sa 09:00)
 */
export function faelligkeitTimestamp(eingang: Date = new Date()): number {
  const ms = eingang.getTime()
  const t = berlinTeile(ms)
  if (t.dow >= 1 && t.dow <= 5 && t.min < 15 * 60) {
    return berlinZuMs(t.y, t.mo, t.d, 17, 0)
  }
  if (t.dow === 6 && t.min < 12 * 60) {
    return berlinZuMs(t.y, t.mo, t.d, 13, 0)
  }
  let tagMs = ms
  for (let i = 0; i < 8; i++) {
    tagMs += MS_PRO_TAG
    const nt = berlinTeile(tagMs)
    if (nt.dow !== 7) return berlinZuMs(nt.y, nt.mo, nt.d, 9, 0)
  }
  return berlinZuMs(t.y, t.mo, t.d, 9, 0) // theoretischer Fallback
}

/** Berliner Wochentag (1 = Montag … 7 = Sonntag) für einen Zeitpunkt. */
export function berlinWochentag(date: Date = new Date()): number {
  return berlinTeile(date.getTime()).dow
}

/** Berliner Monat (1–12) für einen Zeitpunkt. */
export function berlinMonat(date: Date = new Date()): number {
  return berlinTeile(date.getTime()).mo
}

/** Epoch-ms für „heute (Berlin) um h:m" relativ zum gegebenen Zeitpunkt. */
export function berlinHeuteUmMs(h: number, m: number, date: Date = new Date()): number {
  const t = berlinTeile(date.getTime())
  return berlinZuMs(t.y, t.mo, t.d, h, m)
}

/**
 * Grobe Dauer je Behandlung (für die Terminbestätigung).
 * Leerer String → keine Dauer-Zeile anzeigen.
 */
export function behandlungsDauer(slug: string): string {
  const map: Record<string, string> = {
    schnitt_styling: "ca. 1–1,5 Stunden",
    farbe_ansatz: "ca. 2–3 Stunden",
    straehnen_blondierung: "ca. 2–4 Stunden",
    balayage: "ca. 3–5 Stunden",
    grey_blending: "ca. 3–5 Stunden",
    keratin: "ca. 2–3 Stunden",
    beratungsgespraech: "ca. 30 Minuten",
  }
  return map[slug] ?? ""
}
