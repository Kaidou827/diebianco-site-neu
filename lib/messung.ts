/**
 * lib/messung.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Anonyme Zählung von Nutzerverhalten – ohne Cookies, ohne Kennung.
 *
 * Was gezählt wird: Seitenaufrufe, Scrolltiefe, Klicks auf Anruf/WhatsApp/
 * „Termin anfragen" und die Schritte des Anfrage-Formulars (gesehen, begonnen,
 * Schritt 2, je Feld, Absenden, Fehler, Erfolg). Aus den Schritten ergeben
 * sich die Abbrüche (z. B. begonnen minus erfolgreich).
 *
 * Was NICHT passiert:
 *  - Auf dem Gerät wird nichts gespeichert und nichts ausgelesen (kein Cookie,
 *    kein localStorage, kein Fingerabdruck).
 *  - Es gibt keine Besucher- oder Sitzungs-Kennung. Zwei Ereignisse lassen
 *    sich nicht derselben Person zuordnen.
 *  - Eingaben aus dem Formular werden nie mitgeschickt, nur der Feldname.
 *  - Der Server speichert weder IP-Adresse noch Browser-Kennung, sondern
 *    erhöht nur Tageszähler (siehe app/api/messung und lib/messung-speicher).
 *
 * Deshalb läuft die Zählung unabhängig von der Cookie-Auswahl. Die Dienste
 * von Google und Meta bleiben davon unberührt und laden weiter erst nach
 * Einwilligung (lib/consent-dienste.ts).
 *
 * Diese Datei enthält die gemeinsamen Listen, die Prüfung (pure, getestet) und
 * den Client-Helfer `zaehle`.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const MESS_EREIGNISSE = [
  "seitenaufruf",
  "scroll_50",
  "scroll_90",
  "klick_anruf",
  "anruf_gesehen",
  "klick_whatsapp",
  "klick_termin",
  "formular_gesehen",
  "formular_start",
  "formular_schritt2",
  "formular_feld",
  "formular_absenden",
  "formular_fehler",
  "formular_erfolg",
] as const
export type MessEreignis = (typeof MESS_EREIGNISSE)[number]

// „intern" = Seite wurde nach einem Klick innerhalb der Website neu geladen; woher der
// Besuch ursprünglich kam, ist dann nicht mehr bekannt (es wird ja nichts gespeichert).
export const MESS_QUELLEN = ["google_ads", "meta_ads", "google", "meta", "direkt", "intern", "sonstige"] as const
export type MessQuelle = (typeof MESS_QUELLEN)[number]

export const MESS_GERAETE = ["mobil", "desktop"] as const
export type MessGeraet = (typeof MESS_GERAETE)[number]

/** Felder des Kontakt-Schritts in der Reihenfolge des Formulars. */
export const FORMULAR_FELDER_REIHENFOLGE = ["firstname", "lastname", "phone", "email", "nachricht"] as const

/**
 * Wo ein Anruf-Knopf sitzt. „" = ältere Seitenversion ohne Angabe.
 * Gesetzt über data-anruf-ort, sonst aus der Lage abgeleitet (lib/anruf-ort.ts).
 */
export const ANRUF_ORTE = ["leiste", "popup", "hinweis", "formular", "fussbereich", "danke", "seite", ""] as const

/** Feste Detail-Werte je Ereignis. Ereignisse ohne Eintrag tragen kein Detail. */
const DETAIL_FEST: Partial<Record<MessEreignis, readonly string[]>> = {
  formular_start: ["behandlung", "kontaktfeld"],
  klick_anruf: ANRUF_ORTE,
  // WhatsApp-Knöpfe mit denselben Orten (z. B. „formular" = Knopf im Kontakt-Schritt).
  klick_whatsapp: ANRUF_ORTE,
  anruf_gesehen: ANRUF_ORTE,
  // „email_nachtrag"/„adresse_nachtrag" = erst nach dem Absenden eingetragen (keine Stufe des Trichters).
  // „adresse_schritt" = Adress-Schritt (Schritt 3) erreicht, „adresse_spaeter" = dort „Lieber später" gewählt.
  formular_feld: [...FORMULAR_FELDER_REIHENFOLGE, "email_nachtrag", "adresse_schritt", "adresse_nachtrag", "adresse_spaeter"],
  formular_fehler: ["pflichtfeld", "telefon", "email", "server", "netz", "mail_versand", "hubspot", "adresse"],
}
/** Ereignisse, deren Detail die gewählte Behandlung ist (Wert aus dem Formular-Schema). */
const DETAIL_BEHANDLUNG: readonly MessEreignis[] = ["formular_schritt2", "formular_erfolg"]

/** Erste Pfad-Abschnitte, die es auf der Website gibt. Alles andere zählt als „/sonstige". */
const BEKANNTE_BEREICHE = new Set([
  "",
  "kontakt",
  "friseur-krefeld",
  "behandlungen-preise",
  "dienstleistungen",
  "grey-blending-krefeld",
  "grey-blending-beratung",
  "balayage-krefeld",
  "ueber-uns",
  "gemeinsam-erleben",
  "jobs",
  "blog",
  "mentoring",
  "ergebnisse",
  "impressum",
  "datenschutz",
  "anfrage-vorschau",
])

export interface MessDatensatz {
  ereignis: MessEreignis
  seite: string
  quelle: MessQuelle
  geraet: MessGeraet
  detail: string
}

/**
 * Pfad auf eine bekannte Seite der Website bringen (pure): ohne Parameter,
 * ohne Schrägstrich am Ende, höchstens drei Abschnitte. Unbekanntes oder
 * Auffälliges wird zu „/sonstige", damit niemand beliebige Texte einschleust.
 */
export function normalisiereSeite(pfad: unknown): string {
  if (typeof pfad !== "string") return "/sonstige"
  const ohneParameter = pfad.split(/[?#]/)[0].trim()
  if (!ohneParameter.startsWith("/") || ohneParameter.length > 90) return "/sonstige"
  const teile = ohneParameter.split("/").filter(Boolean)
  if (teile.length > 3) return "/sonstige"
  if (teile.some((t) => !/^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$/.test(t))) return "/sonstige"
  if (!BEKANNTE_BEREICHE.has((teile[0] || "").toLowerCase())) return "/sonstige"
  return "/" + teile.join("/")
}

/** Rohdaten vom Client prüfen (pure). Ungültiges → null, es wird dann nichts gezählt. */
export function pruefeMessDaten(roh: unknown): MessDatensatz | null {
  if (!roh || typeof roh !== "object") return null
  const r = roh as Record<string, unknown>
  const ereignis = r.e as MessEreignis
  if (!MESS_EREIGNISSE.includes(ereignis)) return null
  const quelle = MESS_QUELLEN.includes(r.q as MessQuelle) ? (r.q as MessQuelle) : "sonstige"
  const geraet = MESS_GERAETE.includes(r.g as MessGeraet) ? (r.g as MessGeraet) : "desktop"

  let detail = typeof r.d === "string" ? r.d : ""
  const fest = DETAIL_FEST[ereignis]
  if (fest) {
    if (!fest.includes(detail)) return null
  } else if (DETAIL_BEHANDLUNG.includes(ereignis)) {
    if (!/^[a-z0-9_]{0,40}$/.test(detail)) detail = ""
  } else {
    detail = ""
  }
  return { ereignis, seite: normalisiereSeite(r.s), quelle, geraet, detail }
}

/** Name des Tageszählers für einen Datensatz. Trenner „|" kommt in keinem Teil vor. */
export function zaehlerFeld(d: MessDatensatz): string {
  return [d.ereignis, d.seite, d.quelle, d.geraet, d.detail].join("|")
}

/** Gegenstück zu zaehlerFeld (pure). Unlesbares → null. */
export function leseZaehlerFeld(feld: string): MessDatensatz | null {
  const [ereignis, seite, quelle, geraet, detail = ""] = feld.split("|")
  if (!MESS_EREIGNISSE.includes(ereignis as MessEreignis) || !seite) return null
  return {
    ereignis: ereignis as MessEreignis,
    seite,
    quelle: (MESS_QUELLEN.includes(quelle as MessQuelle) ? quelle : "sonstige") as MessQuelle,
    geraet: (MESS_GERAETE.includes(geraet as MessGeraet) ? geraet : "desktop") as MessGeraet,
    detail,
  }
}

/**
 * Grobe Herkunft eines Seitenaufrufs (pure). `suche` ist der Parameter-Teil der
 * Adresse, `referrer` die verweisende Seite, `eigenerHost` die eigene Domain.
 * Es bleibt bei wenigen Töpfen – Kampagnen- oder Klick-Kennungen werden nur
 * auf „vorhanden" geprüft und nie gezählt oder weitergegeben.
 */
export function bestimmeQuelle(suche: string, referrer: string, eigenerHost: string): MessQuelle {
  const p = new URLSearchParams(suche)
  const quelle = (p.get("utm_source") || "").toLowerCase()
  const medium = (p.get("utm_medium") || "").toLowerCase()
  const bezahlt = /cpc|ppc|paid|ads/.test(medium)
  if (p.get("gclid") || p.get("gbraid") || p.get("wbraid") || (/google/.test(quelle) && bezahlt)) return "google_ads"
  const istMeta = /facebook|instagram|meta|^fb$|^ig$/.test(quelle)
  if (istMeta && bezahlt) return "meta_ads"

  let refHost = ""
  try {
    refHost = referrer ? new URL(referrer).host.toLowerCase() : ""
  } catch {
    refHost = ""
  }
  if (p.get("fbclid") || istMeta || /(^|\.)(facebook|instagram)\.com$/.test(refHost)) return "meta"
  if (/google/.test(quelle) || /(^|\.)google\.[a-z.]+$/.test(refHost)) return "google"
  if (quelle) return "sonstige"
  if (!refHost) return "direkt"
  if (refHost === eigenerHost.toLowerCase()) return "intern"
  return "sonstige"
}

/** Tag in Europe/Berlin als JJJJ-MM-TT (pure). */
export function tagBerlin(zeit: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(zeit)
}

/** Offensichtliche Programme (Suchmaschinen, Prüf-Werkzeuge) nicht mitzählen (pure). */
export function istBot(userAgent: string): boolean {
  return !userAgent || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python|scrapy/i.test(userAgent)
}

// ── Client ──────────────────────────────────────────────────────────────────

const MESS_PFAD = "/api/messung"

// Herkunft des ersten Seitenaufrufs, nur im Arbeitsspeicher der geöffneten Seite.
// Übersteht Seitenwechsel innerhalb der Website, aber kein Neuladen.
let ersteQuelle: MessQuelle | null = null

function quelleDesBesuchs(): MessQuelle {
  if (!ersteQuelle) {
    ersteQuelle = bestimmeQuelle(window.location.search, document.referrer || "", window.location.host)
  }
  return ersteQuelle
}

/**
 * Ein Ereignis anonym zählen. No-op ohne window. Schlägt nie fehl und wartet
 * auf nichts – die Seite merkt von der Zählung nichts.
 */
export function zaehle(ereignis: MessEreignis, detail = ""): void {
  if (typeof window === "undefined") return
  try {
    const daten = JSON.stringify({
      e: ereignis,
      s: window.location.pathname,
      q: quelleDesBesuchs(),
      g: window.matchMedia && window.matchMedia("(max-width: 767px)").matches ? "mobil" : "desktop",
      d: detail,
    })
    if (typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(MESS_PFAD, new Blob([daten], { type: "text/plain" }))
    } else {
      void fetch(MESS_PFAD, { method: "POST", body: daten, keepalive: true, credentials: "omit" }).catch(() => {})
    }
  } catch {
    /* Zählung darf die Seite nie stören. */
  }
}
