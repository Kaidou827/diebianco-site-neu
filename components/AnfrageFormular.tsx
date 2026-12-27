"use client"

/**
 * components/AnfrageFormular.tsx
 * ─────────────────────────────────────────────────────────────────────────
 * Wiederverwendbares Anfrage-Formular (Briefing Abschnitt 2), schema-getrieben
 * aus lib/hubspot/schema.ts.
 *
 *   variante="standard"  Behandlung -> schlanker Kontakt (Name, Handy, opt. Mail,
 *                        Wunschzeitraum) => Welle 1, fertig
 *   variante="deep"      zusätzlich Phase B (je Antwort ein PATCH => Welle 2)
 *
 *   theme="creme"        Creme/Taupe (kein Gold)
 *   theme="dunkel"       dunkler Kasten + Gold-Buttons
 *   theme="hell"         helle Karte + Gold-Akzent (Ad-Landingpage /kontakt)
 *
 *   chrome=false         ohne eigenen Kartenrahmen (zum Einbetten)
 *   dankeUrl             nach Abschluss dorthin weiterleiten (Conversion-Tag)
 *   vorauswahlModus      "direkt" (Schritt 1 entfällt) oder "markiert" (Schritt 1
 *                        bleibt, Behandlung ist vorgemerkt)
 *   kopf="schlank"       ohne die Zeile „In unter 1 Minute · unverbindlich" und
 *                        Bewertung, wenn beides direkt über dem Formular steht
 *
 * Messpunkte, nie mit Eingaben, nur mit Schritt-, Feld- und Behandlungsnamen:
 *  - anonym ohne Cookies (lib/messung.ts): gesehen, Start, Schritt 2, je Feld,
 *    Absenden, Fehler, Erfolg. Daraus ergeben sich die Abbrüche je Schritt.
 *  - dataLayer für GTM (nur mit Einwilligung ausgewertet): `lead_form_start`,
 *    `lead_form_step2`; der Abschluss `lead_form_success` kommt aus
 *    components/LeadErfolgTracking.
 *
 * Vollständig gekapselt unter `.db-formular`.
 * ─────────────────────────────────────────────────────────────────────────
 */

import type React from "react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Script from "next/script"
import FormularBeispiel from "@/components/FormularBeispiel"
import { FORMULAR_FELDER, FARB_BEHANDLUNGEN, optionWert, type FeldDefinition } from "@/lib/hubspot/schema"
import { leadWertProxy, pruefeTelefon } from "@/lib/lead-logic"
import LeadErfolgTracking from "@/components/LeadErfolgTracking"
import EmailNachtrag, { NACHTRAG_KEY } from "@/components/EmailNachtrag"
import { leseAttribution, erfasseFirstTouch } from "@/lib/attribution"
import { PREIS_KLAUSEL_TEXT } from "@/lib/preistexte"
import { waSalonFrageLink, waAnfrageLink } from "@/lib/whatsapp"
import { salonTelefon, salonTelefonHref, googleBewertung } from "@/lib/site-info"
import { pushDataLayer } from "@/lib/tracking"
import { zaehle, FORMULAR_FELDER_REIHENFOLGE, type MessEreignis } from "@/lib/messung"
import { hatMarketingZustimmung } from "@/lib/consent"
import { hasheNutzerdaten, type GehashteNutzerdaten } from "@/lib/nutzerdaten"

// ── Cloudflare Turnstile (explizites Rendering) ──────────────────────────────
interface TurnstileRenderOptions {
  sitekey: string
  theme?: "light" | "dark" | "auto"
  callback?: (token: string) => void
  "expired-callback"?: () => void
  "error-callback"?: () => void
  appearance?: "always" | "execute" | "interaction-only"
  language?: string
}
interface TurnstileApi {
  render: (el: HTMLElement, opts: TurnstileRenderOptions) => string
  remove: (widgetId: string) => void
  reset: (widgetId?: string) => void
}
declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

/**
 * Rendert das Turnstile-Widget EXPLIZIT beim Mount und entfernt es beim Unmount.
 * Nötig, weil das implizite Rendering (Scan beim Script-Load) das Widget im
 * mehrstufigen Formular nicht findet – der Container entsteht erst im Kontakt-
 * Schritt. Der Token kommt über `callback` (Invisible-Modus liefert ihn
 * automatisch); bei Ablauf/Fehler wird er geleert und das Widget zurückgesetzt.
 */
function TurnstileWidget({
  siteKey,
  dark,
  scriptReady,
  onToken,
  onExpire,
}: {
  siteKey: string
  dark: boolean
  scriptReady: boolean
  onToken: (token: string) => void
  onExpire: () => void
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const widgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!scriptReady || !containerRef.current || !window.turnstile) return
    const el = containerRef.current
    widgetIdRef.current = window.turnstile.render(el, {
      sitekey: siteKey,
      theme: dark ? "dark" : "light",
      // Nur einblenden, wenn Cloudflare wirklich eine Rückfrage braucht. Sonst stand
      // „Bestätigen Sie, dass Sie ein Mensch sind" (Sie-Form) mitten im Formular.
      appearance: "interaction-only",
      language: "de",
      callback: (token: string) => onToken(token),
      "expired-callback": () => {
        onExpire()
        if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current)
      },
      "error-callback": () => onExpire(),
    })
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          /* Widget evtl. schon entfernt – ignorieren. */
        }
      }
      widgetIdRef.current = null
    }
  }, [scriptReady, siteKey, dark, onToken, onExpire])

  return <div ref={containerRef} className="db-turnstile" />
}

type Phase = "behandlung" | "kontakt" | "adresse" | "b" | "fertig"

interface AnfrageFormularProps {
  variante?: "standard" | "deep"
  theme?: "creme" | "dunkel" | "hell"
  chrome?: boolean
  dankeUrl?: string
  /** Behandlung vorauswählen (z. B. "Grey Blending") → Schritt 1 wird übersprungen. */
  vorauswahlBehandlung?: string
  /**
   * Nur mit vorauswahlBehandlung. "direkt" (Standard): Schritt 1 entfällt, das
   * Formular startet bei den Kontaktdaten. "markiert": Schritt 1 bleibt sichtbar,
   * die Behandlung ist vorgemerkt und wird mit „Weiter" übernommen.
   */
  vorauswahlModus?: "direkt" | "markiert"
  /**
   * "voll" (Standard): Kopfzeile mit „In unter 1 Minute · unverbindlich" und Bewertung.
   * "schlank": ohne diese Zeile – für Seiten, die beides direkt über dem Formular
   * zeigen. Spart auf dem Handy Platz, damit alle Antworten ins Bild passen.
   */
  kopf?: "voll" | "schlank"
}

// Foto-Upload ist noch nicht an die HubSpot Files API angebunden (Roadmap-Schritt).
// Bis dahin wird der Foto-Schritt aus Phase B ausgeblendet, statt einen
// nicht-funktionierenden Datei-Upload zu zeigen.
const FOTO_UPLOAD_AKTIV = false

interface AntwortZeile {
  frageKurz: string
  wertLabel: string
}

const BEHANDLUNG_FELD = FORMULAR_FELDER.find((f) => f.hubspotName === "wunsch_behandlung")!
const ZEITRAUM_FELD = FORMULAR_FELDER.find((f) => f.hubspotName === "wunschzeitraum")
const WHATSAPP_FELD = FORMULAR_FELDER.find((f) => f.hubspotName === "whatsapp_ok")
// Höhe der festen Kopfzeile der Website (Handy 97 px, Computer 113 px) plus etwas Luft.
const KOPFZEILE_PX = 116
const FARB_WERTE = new Set(FARB_BEHANDLUNGEN.map(optionWert))
/**
 * Nur für die Anzeige: weiche Trennstelle in langen Wörtern, damit sie in den
 * schmalen Knöpfen (Handy, zwei Spalten) an der richtigen Stelle umbrechen.
 * Der gespeicherte Wert wird weiter aus dem unveränderten Label gebildet.
 */
const anzeigeLabel = (label: string) => label.replace("Beratungsgespräch", "Beratungs\u00ADgespräch")
const WHATSAPP_JA = optionWert("Ja, gerne")
const UNSICHER = optionWert("Weiß ich noch nicht")

// Behandlung aus ?behandlung=<slug> vorwählen (z. B. von den Knöpfen der Preisseite).
const BEHANDLUNG_AUS_SLUG: Record<string, string> = {
  "grey-blending": "Grey Blending",
  balayage: "Balayage",
  straehnen: "Strähnen / Blondierung",
  "straehnen-blondierung": "Strähnen / Blondierung",
  blondierung: "Strähnen / Blondierung",
  "farbe-ansatz": "Farbe / Ansatz",
  farbe: "Farbe / Ansatz",
  ansatz: "Farbe / Ansatz",
  schnitt: "Schnitt & Styling",
  "schnitt-styling": "Schnitt & Styling",
  keratin: "Keratin",
  beratung: "Beratungsgespräch",
  beratungsgespraech: "Beratungsgespräch",
}

// B4: optionales Feld „Wann möchtest du kommen?". Die Werte sind auf die
// BESTEHENDEN wunschzeitraum-Enum-Optionen (Vormittags/Nachmittags/Samstag/Egal)
// gemappt, damit beim Einschalten nur gültige Werte in HubSpot landen (keine neue
// Property-Option nötig). Rein technisches Mapping – die gespeicherte Bezeichnung
// entspricht nicht der Dringlichkeits-Bedeutung (Folge-Thema: eigene Optionen oder
// Property „dringlichkeit").
const KOMMEN_OPTIONEN: Array<{ value: string; label: string }> = [
  { value: optionWert("Vormittags"), label: "Diese Woche" },
  { value: optionWert("Nachmittags"), label: "In 2 Wochen" },
  { value: optionWert("Samstag"), label: "Später" },
  { value: optionWert("Egal"), label: "Nur informieren" },
]

// Kampagnen-Attribution: zentral in lib/attribution (First-Touch im Speicher,
// sessionStorage nur nach Consent). Keys inkl. utm_content, fbclid, landingpage, referrer.

const KURZ: Record<string, string> = {
  wunsch_behandlung: "Behandlung",
  haarlaenge: "Haarlänge",
  farb_vorgeschichte: "Farbe 12 Mon.",
  foto_haare: "Fotos",
  erreichbarkeit: "Erreichbar",
  whatsapp_ok: "WhatsApp",
  dringlichkeit: "Zeitrahmen",
  anmerkung_kundin: "Anmerkung",
}

/** Fünf Sterne, anteilig gefüllt nach der Google-Bewertung (4,7 → letzter Stern zu 70 %). */
function Sterne() {
  const anteil = Math.max(0, Math.min(1, googleBewertung.wert / 5)) * 100
  const reihe = [0, 1, 2, 3, 4].map((i) => (
    <svg key={i} viewBox="0 0 20 20">
      <path d="M10 1.6l2.47 5.006 5.526.803-4 3.9.944 5.503L10 14.2l-4.94 2.612.944-5.503-4-3.9 5.526-.803L10 1.6z" />
    </svg>
  ))
  return (
    <span className="db-sterne" aria-hidden="true">
      <span className="db-sterne-leer">{reihe}</span>
      <span className="db-sterne-voll" style={{ width: `${anteil}%` }}>
        {reihe}
      </span>
    </span>
  )
}

export default function AnfrageFormular({
  variante = "deep",
  theme = "creme",
  chrome = true,
  dankeUrl,
  vorauswahlBehandlung,
  vorauswahlModus = "direkt",
  kopf = "voll",
}: AnfrageFormularProps) {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""
  const isTurnstileEnabled = turnstileSiteKey.length > 0
  const preisrahmenAktiv = process.env.NEXT_PUBLIC_FORM_PREISRAHMEN === "true"
  const istDeep = variante === "deep"
  const vorauswahlWert = vorauswahlBehandlung ? optionWert(vorauswahlBehandlung) : ""
  // „vorausgewaehlt" heißt: Schritt 1 entfällt ganz. Im Modus "markiert" bleibt er sichtbar.
  const vorausgewaehlt = Boolean(vorauswahlWert) && vorauswahlModus === "direkt"

  const [phase, setPhase] = useState<Phase>(vorausgewaehlt ? "kontakt" : "behandlung")
  const [bIndex, setBIndex] = useState(0)
  const [contactId, setContactId] = useState("")
  const [zeitBeleg, setZeitBeleg] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fehler, setFehler] = useState("")
  const [info, setInfo] = useState("")
  const [stapelOffen, setStapelOffen] = useState(false)
  const [sichtbar, setSichtbar] = useState(false)
  const [einwilligung, setEinwilligung] = useState(false)
  // Im Kontakt-Schritt nur Name und Handy (Wunsch von Teresa, 21.12.2026). E-Mail und
  // Adresse fragt components/EmailNachtrag erst nach dem Absenden ab.
  // Nach dem ersten Absende-Versuch leere/falsche Pflichtfelder rot markieren.
  const [versucht, setVersucht] = useState(false)
  // Schritt 3 (Wunsch von Teresa, 21.12.2026): Adresse als eigener Schritt nach dem
  // Absenden. Die Anfrage ist da schon gespeichert; die Adresse geht per Welle 3 nach.
  const [adresse, setAdresse] = useState({ strasse: "", plz: "", ort: "" })
  const [adresseVersucht, setAdresseVersucht] = useState(false)
  const [adresseSendet, setAdresseSendet] = useState(false)
  const nachtragRef = useRef<{ contactId: string; token: string } | null>(null)
  const leadGemerkt = useRef(false)

  // Turnstile: Script-Bereitschaft + aktueller Token (Ref für synchronen Zugriff
  // beim Absenden, State nur fürs Re-Render des Widgets).
  const [turnstileScriptReady, setTurnstileScriptReady] = useState(false)
  const [, setTurnstileToken] = useState("")
  const turnstileTokenRef = useRef("")
  const setzeToken = useCallback((t: string) => {
    turnstileTokenRef.current = t
    setTurnstileToken(t)
  }, [])
  const leereToken = useCallback(() => {
    turnstileTokenRef.current = ""
    setTurnstileToken("")
  }, [])

  const [daten, setDaten] = useState<Record<string, string>>({
    wunsch_behandlung: vorauswahlWert,
    firstname: "",
    lastname: "",
    phone: "",
    email: "",
    wunschzeitraum: "",
    nachricht: "",
  })
  const [stapel, setStapel] = useState<AntwortZeile[]>([])

  const wurzelRef = useRef<HTMLElement | null>(null)
  const nameRef = useRef<HTMLInputElement | null>(null)
  const frageRef = useRef<HTMLDivElement | null>(null)
  const istFarbe = FARB_WERTE.has(daten.wunsch_behandlung)

  const phaseBFelder = useMemo<FeldDefinition[]>(
    () =>
      istDeep
        ? FORMULAR_FELDER.filter(
            (f) =>
              f.welle === 2 &&
              (!f.nurBeiFarbe || istFarbe) &&
              (FOTO_UPLOAD_AKTIV || f.fieldType !== "file") &&
              // anmerkung_kundin + whatsapp_ok werden jetzt im Kontakt-Schritt erfasst
              f.hubspotName !== "anmerkung_kundin" &&
              f.hubspotName !== "whatsapp_ok",
          )
        : [],
    [istFarbe, istDeep],
  )

  const kontaktSchritt = vorausgewaehlt ? 1 : 2
  const gesamtSchritte = kontaktSchritt + phaseBFelder.length
  const aktuellerSchritt =
    phase === "behandlung"
      ? 1
      : phase === "kontakt"
        ? kontaktSchritt
        : phase === "b"
          ? kontaktSchritt + 1 + bIndex
          : gesamtSchritte + 1

  // Deep: Fortschritt erst NACH dem Kontakt-Schritt zeigen (davor wirkt "X/7"
  // abschreckend; der Lead ist ohnehin erst mit Welle 1 gesichert).
  // Im Kontakt-Schritt ohne Kreise: Die Zeile mit der gewählten Behandlung zeigt den
  // Stand, und der Absenden-Knopf rückt auf dem Handy ins erste Bild.
  const zeigeFortschritt =
    ((variante === "standard" && phase !== "kontakt" && phase !== "adresse") || phase === "b" || phase === "fertig") && gesamtSchritte > 1

  const gewaehlteBehandlung = BEHANDLUNG_FELD.optionen!.find((l) => optionWert(l) === daten.wunsch_behandlung) || ""
  // Sichtbare Bestätigung je Feld: grüner Haken, sobald die Angabe passt.
  const nameOk = daten.firstname.trim().length >= 2
  const telefonOk = pruefeTelefon(daten.phone).ok
  const feldKlasse = (ok: boolean, pflicht: boolean, leer: boolean) =>
    `db-feld${ok ? " db-feld-gut" : versucht && (pflicht || !leer) ? " db-feld-fehlt" : ""}`
  const haken = <span className="db-feld-ok" aria-hidden="true">✓</span>
  // Straße mit Hausnummer: mindestens ein Buchstabe und eine Ziffer.
  const strasseOk = /[A-Za-zÄÖÜäöüß].*\d/.test(adresse.strasse.trim())
  const plzOk = /^\d{5}$/.test(adresse.plz.trim())
  const ortOk = adresse.ort.trim().length >= 2
  const adrKlasse = (ok: boolean) => `db-feld${ok ? " db-feld-gut" : adresseVersucht ? " db-feld-fehlt" : ""}`
  const setAdr = (k: "strasse" | "plz" | "ort", v: string) => setAdresse((a) => ({ ...a, [k]: v }))
  // Sind die Pflichtfelder nach einem Fehlversuch ausgefüllt, verschwindet die Meldung.
  useEffect(() => {
    if (phase === "kontakt" && nameOk && telefonOk && fehler.startsWith("Bitte noch ausfüllen")) setFehler("")
    if (phase === "adresse" && strasseOk && plzOk && ortOk && fehler.startsWith("Bitte noch ausfüllen")) setFehler("")
  }, [phase, nameOk, telefonOk, strasseOk, plzOk, ortOk, fehler])

  useEffect(() => {
    const el = wurzelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (eintraege) => {
        if (eintraege[0]?.isIntersecting) {
          setSichtbar(true)
          zaehle("formular_gesehen")
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // First-Touch-Fallback beim Formular-Mount (global übernimmt AttributionTracker im Layout).
  useEffect(() => {
    erfasseFirstTouch()
  }, [])

  // Behandlung aus ?behandlung=<slug> vorwählen (Knöpfe der Preisseite). Gilt nur,
  // wenn die Seite selbst keine Behandlung vorgibt. Unabhängig vom Preisrahmen-Flag.
  useEffect(() => {
    if (vorauswahlWert) return
    if (typeof window === "undefined") return
    const slug = new URLSearchParams(window.location.search).get("behandlung")?.toLowerCase().trim()
    if (!slug) return
    const label = BEHANDLUNG_AUS_SLUG[slug]
    if (!label) return
    setDaten((d) => ({ ...d, wunsch_behandlung: optionWert(label) }))
    setPhase("kontakt")
  }, [vorauswahlWert])

  // Messpunkte für den Formular-Trichter. Jeder Punkt zählt je geladenem Formular
  // höchstens einmal – so lassen sich die Schritte direkt voneinander abziehen.
  const gemeldet = useRef(new Set<string>())
  const melde = (ereignis: MessEreignis, detail = "") => {
    const merker = `${ereignis}|${detail}`
    if (gemeldet.current.has(merker)) return
    gemeldet.current.add(merker)
    zaehle(ereignis, detail)
  }
  const aktuelleSeite = () => (typeof window !== "undefined" ? window.location.pathname : "")
  const meldeStart = (ausloeser: "behandlung" | "kontaktfeld") => {
    if (gemeldet.current.has("start")) return
    gemeldet.current.add("start")
    zaehle("formular_start", ausloeser)
    pushDataLayer("lead_form_start", { variante, ausloeser, quelle_seite: aktuelleSeite() })
  }
  const meldeFeld = (name: string | undefined) => {
    if (name && (FORMULAR_FELDER_REIHENFOLGE as readonly string[]).includes(name)) melde("formular_feld", name)
  }

  const set = (name: string, value: string) => {
    setDaten((d) => ({ ...d, [name]: value }))
    // Auch ohne Klick ins Feld (automatisches Ausfüllen des Browsers) gilt es als begonnen.
    meldeFeld(name)
  }

  const sanftInSicht = () => {
    requestAnimationFrame(() => {
      const el = frageRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      // Oben zählt erst der Bereich unter der festen Kopfzeile der Website als sichtbar.
      const drin = r.top >= KOPFZEILE_PX && r.bottom <= (window.innerHeight || document.documentElement.clientHeight)
      if (drin) return
      // An den Anfang des Formulars springen (Abstand zur Kopfzeile: scroll-margin-top von
      // .db-formular). Mit "nearest" rutschten gewählte Behandlung und Überschrift des
      // Kontakt-Schritts unter die Kopfzeile.
      ;(wurzelRef.current || el).scrollIntoView({ block: "start", behavior: "smooth" })
    })
  }

  const nutzerHashes = useRef<GehashteNutzerdaten>({})

  const merkeLeadEvent = () => {
    // Lead-Erfolgs-Event vorbereiten – LeadErfolgTracking feuert es einmalig (im
    // Adress-Schritt, sonst auf /kontakt/danke nach Redirect bzw. inline in der Fertig-Phase).
    if (leadGemerkt.current) return
    leadGemerkt.current = true
    try {
      const attr = leseAttribution()
      const payload = {
        behandlung: daten.wunsch_behandlung || "",
        lead_wert: leadWertProxy(daten.wunsch_behandlung || ""),
        quelle_seite: typeof window !== "undefined" ? window.location.pathname : "",
        utm_source: attr.utm_source || "",
        utm_campaign: attr.utm_campaign || "",
        // Nur Hashes (SHA-256) und nur mit Marketing-Einwilligung – für Googles Erweiterte Conversions.
        user_data: nutzerHashes.current,
      }
      sessionStorage.setItem("db_lead_event", JSON.stringify(payload))
    } catch {}
  }

  const zumAbschluss = () => {
    merkeLeadEvent()
    if (dankeUrl) {
      const name = encodeURIComponent(daten.firstname.trim().split(/\s+/)[0] || "")
      window.location.assign(`${dankeUrl}${dankeUrl.includes("?") ? "&" : "?"}name=${name}`)
      return
    }
    setPhase("fertig")
    sanftInSicht()
  }

  const waehleBehandlung = (label: string) => {
    set("wunsch_behandlung", optionWert(label))
    setFehler("")
    setPhase("kontakt")
    sanftInSicht()
    // Namensfeld aktivieren, sobald der Schritt im Bild ist (auf dem Handy geht dann oft gleich die Tastatur auf).
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 450)
    meldeStart("behandlung")
    if (!gemeldet.current.has("schritt2")) {
      gemeldet.current.add("schritt2")
      zaehle("formular_schritt2", optionWert(label))
      pushDataLayer("lead_form_step2", { variante, behandlung: optionWert(label), quelle_seite: aktuelleSeite() })
    }
  }

  // Wartet bis zu maxMs auf ein Turnstile-Token (Invisible-Modus liefert es
  // asynchron). Gibt den Token oder "" (Timeout) zurück.
  const warteAufToken = (maxMs: number) =>
    new Promise<string>((resolve) => {
      const start = Date.now()
      const tick = () => {
        if (turnstileTokenRef.current) return resolve(turnstileTokenRef.current)
        if (Date.now() - start >= maxMs) return resolve("")
        setTimeout(tick, 250)
      }
      tick()
    })

  // Fehlermeldung zeigen und auf dem Handy in Sicht holen (sie steht unter dem Knopf).
  const zeigeFehler = (text: string) => {
    setFehler(text)
    if (typeof window === "undefined") return
    window.requestAnimationFrame(() => {
      wurzelRef.current?.querySelector(".db-fehler")?.scrollIntoView({ block: "nearest", behavior: "smooth" })
    })
  }

  const sendeWelle1 = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setVersucht(true)
    const form = e.currentTarget
    const honeypot = (form.querySelector('input[name="website"]') as HTMLInputElement | null)?.value || ""

    // Eigene Prüfung statt der stillen Browser-Prüfung (form noValidate): Die
    // Kundin sieht immer, WAS fehlt, und wir zählen jeden Fehler mit.
    // Pflicht sind nur Name und Handynummer. Die E-Mail ist freiwillig (nur für die
    // Bestätigung); der Name steht in einem Feld, der Server trennt Vor- und Nachname.
    const leer = [
      !daten.firstname.trim() && "Name",
      !daten.phone.trim() && "Handynummer",
    ].filter(Boolean) as string[]
    if (leer.length) {
      zeigeFehler(`Bitte noch ausfüllen: ${leer.join(", ")}.`)
      melde("formular_fehler", "pflichtfeld")
      return
    }
    const tel = pruefeTelefon(daten.phone)
    if (!tel.ok) {
      zeigeFehler(
        tel.grund === "zu_lang"
          ? "Die Handynummer hat zu viele Ziffern. Bitte prüfen (z. B. 0174 1234567)."
          : "Die Handynummer scheint unvollständig. Bitte prüfen (z. B. 0174 1234567).",
      )
      melde("formular_fehler", "telefon")
      return
    }
    if (daten.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(daten.email.trim())) {
      zeigeFehler("Die E-Mail-Adresse stimmt so nicht. Bitte prüfen (z. B. name@web.de).")
      melde("formular_fehler", "email")
      return
    }

    setIsSubmitting(true)
    setFehler("")

    // Turnstile (Invisible): Token liegt meist schon vor. Wenn nicht, NICHT still
    // blockieren, sondern kurz warten und danach ohne Token absenden (der Server
    // nimmt den Lead trotzdem an und markiert ihn „ohne_turnstile").
    let token = turnstileTokenRef.current
    let spamProtectionRequired = isTurnstileEnabled
    let turnstileTimeout = false
    if (isTurnstileEnabled && !token) {
      setInfo("Kurze Sicherheitsprüfung läuft – wir senden gleich automatisch ab …")
      token = await warteAufToken(10_000)
      setInfo("")
      if (!token) {
        spamProtectionRequired = false
        turnstileTimeout = true
      }
    }

    try {
      const quelleSeite = typeof window !== "undefined" ? window.location.pathname : ""
      const tracking = leseAttribution()

      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          welle: 1,
          variante,
          firstname: daten.firstname,
          lastname: daten.lastname,
          phone: daten.phone,
          email: daten.email,
          wunsch_behandlung: daten.wunsch_behandlung,
          wunschzeitraum: daten.wunschzeitraum || undefined,
          whatsapp_ok: daten.whatsapp_ok || undefined,
          nachricht: daten.nachricht.trim() || undefined,
          einwilligung_marketing: einwilligung,
          quelle_seite: quelleSeite || undefined,
          tracking: Object.keys(tracking).length ? tracking : undefined,
          honeypot,
          turnstileToken: token || undefined,
          spamProtectionRequired,
          turnstileTimeout: turnstileTimeout || undefined,
        }),
      })
      const json = (await res.json()) as { ok: boolean; contactId?: string; nachtragToken?: string; message?: string }
      if (!json.ok) {
        zeigeFehler(json.message || "Konnte nicht gespeichert werden.")
        melde("formular_fehler", "server")
        return
      }
      melde("formular_erfolg", daten.wunsch_behandlung || "")
      setContactId(json.contactId || "")
      // Freiwillige Angaben (E-Mail, Adresse) fragen wir erst danach ab (Danke-Seite / Fertig-Phase).
      if (json.contactId && json.nachtragToken) {
        try {
          sessionStorage.setItem(NACHTRAG_KEY, JSON.stringify({ contactId: json.contactId, token: json.nachtragToken }))
        } catch {}
      }
      if (hatMarketingZustimmung()) {
        try {
          nutzerHashes.current = await hasheNutzerdaten(daten.email, daten.phone)
        } catch {}
      }
      setZeitBeleg(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }))
      // Die Anfrage zählt ab hier als Lead, auch wenn jemand im Adress-Schritt aufhört.
      merkeLeadEvent()
      if (json.contactId && json.nachtragToken) {
        nachtragRef.current = { contactId: json.contactId, token: json.nachtragToken }
        setPhase("adresse")
        zaehle("formular_feld", "adresse_schritt")
        sanftInSicht()
        return
      }
      weiterNachAnfrage(json.contactId || "")
    } catch (err) {
      console.error(err)
      zeigeFehler("Fehler beim Senden. Bitte erneut versuchen.")
      melde("formular_fehler", "netz")
    } finally {
      setIsSubmitting(false)
    }
  }

  const weiterNachAnfrage = (kontakt: string) => {
    // Phase B nur, wenn ein Kontakt existiert (sonst könnten die PATCHes nicht
    // zugeordnet werden) – bei HubSpot-Ausfall direkt sauber abschliessen.
    setFehler("")
    if (kontakt && phaseBFelder.length > 0) {
      setPhase("b")
      setBIndex(0)
      sanftInSicht()
    } else {
      zumAbschluss()
    }
  }

  // Schritt 3: Adresse speichern (Welle 3). Scheitert das, geht es trotzdem weiter:
  // Die Anfrage ist schon bei Teresa.
  const sendeAdresse = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdresseVersucht(true)
    if (!strasseOk || !plzOk || !ortOk) {
      const fehlt = [!strasseOk && "Straße und Hausnummer", !plzOk && "PLZ (5 Ziffern)", !ortOk && "Ort"].filter(Boolean)
      setFehler(`Bitte noch ausfüllen: ${fehlt.join(", ")}.`)
      return
    }
    const n = nachtragRef.current
    if (!n) return weiterNachAnfrage(contactId)
    setAdresseSendet(true)
    setFehler("")
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          welle: 3,
          contactId: n.contactId,
          token: n.token,
          strasse: adresse.strasse.trim(),
          plz: adresse.plz.trim(),
          ort: adresse.ort.trim(),
        }),
      })
      const json = (await res.json().catch(() => ({ ok: false }))) as { ok: boolean }
      if (json.ok) {
        zaehle("formular_feld", "adresse_nachtrag")
        try {
          const raw = sessionStorage.getItem(NACHTRAG_KEY)
          if (raw) sessionStorage.setItem(NACHTRAG_KEY, JSON.stringify({ ...JSON.parse(raw), adresseDa: true }))
        } catch {}
      } else {
        zaehle("formular_fehler", "adresse")
      }
    } catch {
      zaehle("formular_fehler", "adresse")
    } finally {
      setAdresseSendet(false)
    }
    weiterNachAnfrage(n.contactId)
  }

  const adresseSpaeter = () => {
    zaehle("formular_feld", "adresse_spaeter")
    weiterNachAnfrage(nachtragRef.current?.contactId || contactId)
  }

  const beantworte = (feld: FeldDefinition, wert: string, wertLabel: string) => {
    set(feld.hubspotName, wert)
    setStapel((s) => [...s, { frageKurz: KURZ[feld.hubspotName] || feld.label, wertLabel }])

    if (wert) {
      void fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ welle: 2, contactId, updates: { [feld.hubspotName]: wert } }),
      }).catch((err) => console.error("Welle 2 PATCH fehlgeschlagen:", err))
    }

    if (bIndex + 1 < phaseBFelder.length) {
      setBIndex((i) => i + 1)
      sanftInSicht()
    } else {
      zumAbschluss()
    }
  }

  const ueberspringe = (feld: FeldDefinition) => beantworte(feld, "", "übersprungen")

  const zusage = (() => {
    const err = daten.erreichbarkeit
    const zeit = err && err !== "egal" ? err : ""
    const waJa = daten.whatsapp_ok === WHATSAPP_JA
    if (err) return `Teresa ruft dich ${zeit ? zeit + " " : ""}an${waJa ? " oder schreibt dir" : ""}`
    if (waJa) return "Teresa ruft dich an oder schreibt dir"
    return "Teresa meldet sich in naher Zukunft persönlich bei dir"
  })()

  const sichtbarerStapel = stapelOffen ? stapel : stapel.slice(-3)
  const versteckt = stapel.length - sichtbarerStapel.length

  const fehlerBox = fehler ? (
    <div className="db-fehler" role="alert">
      <p>{fehler}</p>
      <p className="db-fehler-fallback">
        Klappt es gerade nicht? Erreich uns direkt per{" "}
        <a href={waSalonFrageLink(gewaehlteBehandlung || undefined)} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>{" "}
        oder telefonisch unter <a href={salonTelefonHref}>{salonTelefon}</a>.
      </p>
    </div>
  ) : null

  const themeClass = theme === "dunkel" ? " db-dunkel" : theme === "hell" ? " db-hell" : ""

  return (
    <section
      ref={wurzelRef}
      data-db-phase={phase}
      className={`db-formular${themeClass}${sichtbar ? " db-sichtbar" : ""}`}
      aria-label="Terminanfrage"
    >
      {isTurnstileEnabled && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onLoad={() => setTurnstileScriptReady(true)}
          onReady={() => setTurnstileScriptReady(true)}
        />
      )}

      <div className={`db-karte${chrome ? "" : " db-bare"}`}>
        {/* Kopf: Fortschritt + Rating */}
        <div className="db-kopf">
          {kopf === "voll" && (
            <div className="db-kopf-zeile">
              <span className="db-eyebrow">
                {istDeep ? "✦ Unverbindlich · Antwort in naher Zukunft" : "✦ In unter 1 Minute · unverbindlich"}
              </span>
              <span className="db-rating">
                <Sterne />
                <strong>{googleBewertung.wertText}</strong> · {googleBewertung.anzahl} bei Google
              </span>
            </div>
          )}
          {zeigeFortschritt && (
            <div className="db-fortschritt" aria-hidden="true">
              {Array.from({ length: gesamtSchritte }).map((_, i) => {
                const n = i + 1
                const cls = n < aktuellerSchritt ? "db-erledigt" : n === aktuellerSchritt ? "db-jetzt" : "db-offen"
                return (
                  <span key={n} className={`db-kreis ${cls}`}>
                    {n < aktuellerSchritt ? "✓" : n}
                  </span>
                )
              })}
              <span className="db-schritt-label">
                {phase === "fertig"
                  ? "Geschafft! 🎉"
                  : istDeep && phase === "b"
                    ? "Freiwillig – nur noch kurze Fragen"
                    : `Schritt ${Math.min(aktuellerSchritt, gesamtSchritte)}/${gesamtSchritte}`}
              </span>
            </div>
          )}
        </div>

        {(phase === "b" || phase === "fertig") && (
          <div className="db-band" role="status">
            ✓ Deine Anfrage ist bei uns
          </div>
        )}

        {stapel.length > 0 && (
          <div className="db-stapel">
            {versteckt > 0 && (
              <button type="button" className="db-mehr" onClick={() => setStapelOffen(true)}>
                {versteckt} weitere {versteckt === 1 ? "Antwort" : "Antworten"} anzeigen
              </button>
            )}
            {sichtbarerStapel.map((z, i) => (
              <div key={i} className="db-zeile">
                <span className="db-zeile-frage">{z.frageKurz}</span>
                <span className="db-zeile-wert">{z.wertLabel}</span>
              </div>
            ))}
          </div>
        )}

        {(phase === "b" || phase === "fertig") && (
          <div className="db-zusage">
            <span>{zusage}</span>
            {zeitBeleg && <span className="db-zeit">{zeitBeleg}</span>}
          </div>
        )}

        <div className={`db-frage${phase === "behandlung" ? " db-frage-start" : ""}`} ref={frageRef}>
          {phase === "behandlung" && (
            <fieldset className="db-fieldset">
              <legend className="db-legende">{BEHANDLUNG_FELD.frage}</legend>
              <div className="db-optionen db-grid-2 db-grid-immer-2">
                {BEHANDLUNG_FELD.optionen!.map((label) => {
                  const wert = optionWert(label)
                  const aktiv = daten.wunsch_behandlung === wert
                  const ghost = wert === UNSICHER
                  return (
                    <button
                      key={label}
                      type="button"
                      className={`db-option${aktiv ? " db-aktiv" : ""}${ghost ? " db-ghost" : ""}`}
                      onClick={() => waehleBehandlung(label)}
                    >
                      <span>{anzeigeLabel(label)}</span>
                      <span className="db-icon" aria-hidden="true">{aktiv ? "✓" : "›"}</span>
                    </button>
                  )
                })}
              </div>
              {gewaehlteBehandlung && (
                <button
                  type="button"
                  className="db-cta db-weiter"
                  onClick={() => waehleBehandlung(gewaehlteBehandlung)}
                >
                  Weiter →
                </button>
              )}
            </fieldset>
          )}

          {phase === "kontakt" && (
            <form
              noValidate
              onSubmit={sendeWelle1}
              onFocus={(e) => {
                meldeStart("kontaktfeld")
                meldeFeld((e.target as HTMLElement).dataset?.feld)
              }}
              className="db-kontakt"
            >
              <div aria-hidden="true" className="db-honeypot">
                <label htmlFor="db-website">Website</label>
                <input id="db-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>

              {gewaehlteBehandlung && !vorausgewaehlt && (
                <div className="db-gewaehlt">
                  <span>✓ <strong>{gewaehlteBehandlung}</strong></span>
                  <button type="button" className="db-aendern" onClick={() => setPhase("behandlung")}>
                    ändern
                  </button>
                </div>
              )}

              {preisrahmenAktiv && daten.wunsch_behandlung && (
                <div className="db-label" style={{ gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>Richtwert: ab {leadWertProxy(daten.wunsch_behandlung)} €</span>
                  <span className="db-optional" style={{ fontSize: 12, lineHeight: 1.5 }}>{PREIS_KLAUSEL_TEXT}</span>
                </div>
              )}

              {/* Teresas Gesicht + persönliche Zusage: nimmt die Scheu, die eigene Nummer herzugeben. */}
              <div className="db-kontakt-kopf db-teresa-kopf">
                <img
                  className="db-teresa-bild"
                  src="/teresa-formular.jpg"
                  alt="Teresa Bianco"
                  width={64}
                  height={64}
                  loading="lazy"
                />
                <div>
                  <p className="db-legende">Wie erreicht Teresa dich?</p>
                  <p className="db-kontakt-sub">
                    „Ich rufe dich persönlich an. Nichts ist fest gebucht, bevor wir gesprochen haben.“
                    <span className="db-teresa-name"> Teresa Bianco</span>
                  </p>
                </div>
              </div>
              <label className="db-label">
                Vor- und Nachname *
                <span className={feldKlasse(nameOk, true, !daten.firstname.trim())}>
                  <input
                    className="db-input"
                    type="text"
                    required
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    data-feld="firstname"
                    ref={nameRef}
                    placeholder="z. B. Anna Schulz"
                    aria-invalid={versucht && !nameOk}
                    value={daten.firstname}
                    onChange={(e) => set("firstname", e.target.value)}
                  />
                  {nameOk && haken}
                </span>
              </label>
              <label className="db-label">
                Handynummer *
                <span className={feldKlasse(telefonOk, true, !daten.phone.trim())}>
                  <input
                    className="db-input"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    enterKeyHint="next"
                    data-feld="phone"
                    placeholder="z. B. 0174 1234567"
                    aria-invalid={versucht && !telefonOk}
                    value={daten.phone}
                    onChange={(e) => set("phone", e.target.value)}
                  />
                  {telefonOk && haken}
                </span>
              </label>


              {isTurnstileEnabled && (
                <TurnstileWidget
                  siteKey={turnstileSiteKey}
                  dark={theme === "dunkel"}
                  scriptReady={turnstileScriptReady}
                  onToken={setzeToken}
                  onExpire={leereToken}
                />
              )}

              {info && <div className="db-info">{info}</div>}

              {fehlerBox}

              {/* onClick zählt jeden Versuch; fehlt etwas, zeigt sendeWelle1 eine Meldung und zählt sie als Fehler. */}
              <button
                type="submit"
                className="db-cta"
                disabled={isSubmitting}
                onClick={() => melde("formular_absenden")}
              >
                {isSubmitting ? "Sende…" : "Unverbindlich anfragen →"}
              </button>

              <div className="db-oder" aria-hidden="true">
                <span>oder</span>
              </div>
              <a
                className="db-wa-knopf"
                href={waAnfrageLink(gewaehlteBehandlung || undefined)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
                </svg>
                Lieber per WhatsApp schreiben
              </a>



              {gewaehlteBehandlung && <FormularBeispiel behandlung={gewaehlteBehandlung} />}

              {variante === "standard" && (
                <div className="db-vertrauen">
                  <p className="db-vertrauen-zitat">„Ich melde mich persönlich bei dir – versprochen."</p>
                  <p className="db-vertrauen-name">– Teresa Bianco</p>
                  <ul className="db-vertrauen-liste">
                    <li>✓ Persönliche Beratung</li>
                    <li>✓ Antwort in naher Zukunft</li>
                    <li>✓ Keine Verpflichtung</li>
                  </ul>
                </div>
              )}
            </form>
          )}

          {phase === "adresse" && (
            <form noValidate onSubmit={sendeAdresse} className="db-kontakt db-adresse">
              <div className="db-kontakt-kopf">
                <p className="db-adresse-ok">✓ Deine Anfrage ist bei Teresa.</p>
                <p className="db-legende">Damit wir dich im Salon schon kennen</p>
                <p className="db-kontakt-sub">Deine Anschrift kommt auf deine Kundenkarte. Wir geben sie nicht weiter.</p>
              </div>
              <label className="db-label">
                Straße und Hausnummer *
                <span className={adrKlasse(strasseOk)}>
                  <input
                    className="db-input"
                    type="text"
                    autoComplete="street-address"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    placeholder="z. B. Hauptstraße 12"
                    aria-invalid={adresseVersucht && !strasseOk}
                    value={adresse.strasse}
                    onChange={(e) => setAdr("strasse", e.target.value)}
                  />
                  {strasseOk && haken}
                </span>
              </label>
              <div className="db-adresse-zeile">
                <label className="db-label">
                  PLZ *
                  <span className={adrKlasse(plzOk)}>
                    <input
                      className="db-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={5}
                      enterKeyHint="next"
                      placeholder="47802"
                      aria-invalid={adresseVersucht && !plzOk}
                      value={adresse.plz}
                      onChange={(e) => setAdr("plz", e.target.value.replace(/\D/g, ""))}
                    />
                    {plzOk && haken}
                  </span>
                </label>
                <label className="db-label">
                  Ort *
                  <span className={adrKlasse(ortOk)}>
                    <input
                      className="db-input"
                      type="text"
                      autoComplete="address-level2"
                      autoCapitalize="words"
                      enterKeyHint="done"
                      placeholder="Krefeld"
                      aria-invalid={adresseVersucht && !ortOk}
                      value={adresse.ort}
                      onChange={(e) => setAdr("ort", e.target.value)}
                    />
                    {ortOk && haken}
                  </span>
                </label>
              </div>
              {fehler && (
                <div className="db-fehler" role="alert">
                  {fehler}
                </div>
              )}
              <button type="submit" className="db-cta" disabled={adresseSendet}>
                {adresseSendet ? "Speichere…" : "Anfrage abschließen →"}
              </button>
              <button type="button" className="db-spaeter" onClick={adresseSpaeter}>
                Lieber später angeben
              </button>
              <LeadErfolgTracking />
            </form>
          )}

          {phase === "b" && phaseBFelder[bIndex] && (
            <FeldFrage
              feld={phaseBFelder[bIndex]}
              onWaehle={(wert, label) => beantworte(phaseBFelder[bIndex], wert, label)}
              onUeberspringen={() => ueberspringe(phaseBFelder[bIndex])}
            />
          )}

          {phase === "fertig" && (
            <div className="db-fertig">
              <div className="db-fertig-haken">✓</div>
              <p className="db-fertig-titel">Danke, {daten.firstname.trim().split(/\s+/)[0] || "und bis gleich"} 💛</p>
              <p className="db-fertig-text">{zusage}. Du hörst zeitnah von uns.</p>
              <EmailNachtrag />
              <LeadErfolgTracking />
            </div>
          )}
        </div>

        {/* Im Kontakt-Schritt steht die Meldung direkt über dem Absende-Knopf. */}
        {fehler && phase !== "kontakt" && phase !== "adresse" && fehlerBox}
      </div>

      <style>{stil}</style>
    </section>
  )
}

function FeldFrage({
  feld,
  onWaehle,
  onUeberspringen,
}: {
  feld: FeldDefinition
  onWaehle: (wert: string, label: string) => void
  onUeberspringen: () => void
}) {
  const [text, setText] = useState("")

  if (feld.fieldType === "textarea") {
    return (
      <div className="db-fieldset">
        <p className="db-legende">{feld.frage}</p>
        {feld.hinweis && <p className="db-hinweis">{feld.hinweis}</p>}
        <textarea className="db-textarea" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        <div className="db-aktionen">
          <button type="button" className="db-cta" onClick={() => onWaehle(text.trim(), text.trim() || "—")}>
            Fertig
          </button>
          <button type="button" className="db-skip" onClick={onUeberspringen}>
            Überspringen
          </button>
        </div>
      </div>
    )
  }

  if (feld.fieldType === "file") {
    return (
      <div className="db-fieldset">
        <p className="db-legende">{feld.frage}</p>
        {feld.hinweis && <p className="db-hinweis">{feld.hinweis}</p>}
        <input className="db-input" type="file" accept="image/*" multiple />
        <div className="db-aktionen">
          <button type="button" className="db-cta" onClick={() => onWaehle("", "hochgeladen")}>
            Weiter
          </button>
          <button type="button" className="db-skip" onClick={onUeberspringen}>
            Überspringen
          </button>
        </div>
      </div>
    )
  }

  return (
    <fieldset className="db-fieldset">
      <legend className="db-legende">{feld.frage}</legend>
      {feld.hinweis && <p className="db-hinweis">{feld.hinweis}</p>}
      <div className={`db-optionen ${feld.optionen && feld.optionen.length > 3 ? "db-grid-2" : ""}`}>
        {feld.optionen!.map((label) => (
          <button key={label} type="button" className="db-option" onClick={() => onWaehle(optionWert(label), label)}>
            <span>{label}</span>
            <span className="db-icon" aria-hidden="true">›</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const stil = `
.db-formular {
  /* Werte aus dem Designsystem (app/globals.css), keine eigenen Farbtöne */
  --db-creme: rgb(var(--db-surface));
  --db-sand: rgb(var(--db-line));
  --db-taupe: rgb(var(--db-taupe));
  --db-charcoal: rgb(var(--db-ink));
  --db-akzent: rgb(var(--db-ink));
  --db-weiss: #ffffff;
  --db-radius: var(--db-radius-card);
  --db-cta-bg: rgb(var(--db-gold));
  --db-cta-text: rgb(var(--db-ink));
  color: var(--db-charcoal);
  font-size: 16px;
  line-height: 1.5;
  max-width: 640px;
  margin: 0 auto;
}
.db-sichtbar .db-karte { animation: db-entrance .5s ease; }
@keyframes db-entrance { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.db-formular.db-dunkel {
  --db-creme: rgba(0,0,0,0.2);
  --db-sand: rgba(255,255,255,0.14);
  --db-taupe: rgba(255,255,255,0.72);
  --db-charcoal: #ffffff;
  --db-akzent: rgb(var(--db-gold));
  --db-weiss: rgba(0,0,0,0.2);
}
/* Helles Ad-Landing-Theme: helle Karte, dunkler Text, Goldfläche nur beim Knopf */
.db-formular.db-hell {
  --db-creme: #ffffff;
  --db-weiss: rgb(var(--db-surface));
}
.db-formular * { box-sizing: border-box; }
/* Beim Sprung zu einem Schritt bleibt der Anfang des Formulars unter der festen Kopfzeile sichtbar
   (Kopfzeile: Handy 97 px, ab Tablet 113 px). */
.db-formular { scroll-margin-top: 110px; }
@media (min-width: 768px) { .db-formular { scroll-margin-top: 128px; } }
.db-karte { background: var(--db-creme); border: 1px solid var(--db-sand); border-radius: var(--db-radius); padding: 24px; }
.db-karte.db-bare { background: transparent; border: none; border-radius: 0; padding: 0; }
.db-kopf { display: flex; flex-direction: column; gap: 12px; margin-bottom: 18px; }
.db-kopf-zeile { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.db-eyebrow { font-size: 12px; letter-spacing: .05em; text-transform: uppercase; color: var(--db-akzent); border: 1px solid var(--db-sand); border-radius: 999px; padding: 4px 12px; }
.db-rating { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--db-taupe); }
.db-rating strong { color: var(--db-charcoal); }
.db-sterne { position: relative; display: inline-flex; }
.db-sterne-leer { display: inline-flex; color: var(--db-sand); }
.db-sterne-voll { position: absolute; top: 0; bottom: 0; left: 0; display: inline-flex; overflow: hidden; color: var(--db-charcoal); }
.db-sterne svg { width: 15px; height: 15px; fill: currentColor; flex-shrink: 0; }
.db-fortschritt { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.db-kreis { width: 26px; height: 26px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; border: 2px solid var(--db-sand); color: var(--db-taupe); background: transparent; }
.db-kreis.db-erledigt { background: var(--db-cta-bg); border-color: var(--db-cta-bg); color: var(--db-cta-text); }
.db-kreis.db-jetzt { border-color: var(--db-cta-bg); color: var(--db-charcoal); box-shadow: 0 0 0 3px color-mix(in srgb, var(--db-cta-bg) 35%, transparent); }
.db-schritt-label { font-size: 13px; color: var(--db-taupe); margin-left: 4px; }
.db-band { background: var(--db-sand); color: var(--db-charcoal); border-radius: 999px; padding: 8px 16px; font-size: 14px; margin-bottom: 16px; }
.db-stapel { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.db-zeile { display: flex; justify-content: space-between; gap: 12px; background: var(--db-weiss); border: 1px solid var(--db-sand); border-radius: 8px; padding: 8px 12px; font-size: 14px; animation: db-rein .25s ease; }
@keyframes db-rein { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
.db-zeile-frage { color: var(--db-taupe); }
.db-zeile-wert { font-weight: 600; text-align: right; }
.db-mehr { background: none; border: none; color: var(--db-taupe); font-size: 13px; text-decoration: underline; cursor: pointer; padding: 4px 0; text-align: left; min-height: 44px; }
.db-zusage { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; border-top: 1px dashed var(--db-taupe); padding-top: 12px; margin-bottom: 16px; font-style: italic; color: var(--db-charcoal); }
.db-zeit { font-size: 12px; color: var(--db-taupe); font-style: normal; }
.db-frage { min-height: 380px; }
@media (min-width: 640px) { .db-frage { min-height: 320px; } }
/* Schritt 1 braucht keine Mindesthöhe – sonst bleibt unter den Antworten eine leere Fläche. */
.db-frage.db-frage-start { min-height: 0; }
.db-fieldset { border: none; padding: 0; margin: 0; }
.db-legende { font-size: 20px; font-weight: 600; margin: 0 0 14px; padding: 0; color: var(--db-charcoal); }
.db-hinweis { font-size: 13px; color: var(--db-taupe); margin: 0 0 12px; }
.db-optionen { display: grid; grid-template-columns: 1fr; gap: 10px; }
.db-grid-2 { grid-template-columns: 1fr 1fr; }
@media (max-width: 460px) { .db-grid-2 { grid-template-columns: 1fr; } }
/* Schritt 1 bleibt auch auf dem Handy zweispaltig: alle Antworten ohne Scrollen sichtbar. */
.db-grid-2.db-grid-immer-2 { grid-template-columns: 1fr 1fr; }
.db-grid-immer-2 > * { min-width: 0; }
@media (max-width: 460px) {
  .db-grid-immer-2 { gap: 8px; }
  .db-grid-immer-2 .db-option { min-height: 48px; padding: 8px 12px; font-size: 15px; line-height: 1.25; overflow-wrap: break-word; }
  .db-grid-immer-2 .db-icon { display: none; }
  .db-legende { font-size: 18px; line-height: 1.3; margin-bottom: 12px; }
  .db-kopf { margin-bottom: 14px; }
}
.db-weiter { width: 100%; margin-top: 14px; }
.db-option { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 52px; background: var(--db-weiss); border: 1.5px solid var(--db-sand); border-radius: 12px; padding: 14px 16px; font-size: 16px; font-weight: 500; text-align: left; cursor: pointer; transition: border-color .15s, background .15s, transform .1s, color .15s; color: var(--db-charcoal); width: 100%; }
.db-option:hover { border-color: var(--db-cta-bg); transform: translateY(-1px); }
.db-option.db-aktiv { border-color: var(--db-cta-bg); background: var(--db-cta-bg); color: var(--db-cta-text); }
.db-option.db-ghost { background: transparent; color: var(--db-taupe); font-weight: 400; }
.db-option.db-ghost:hover { border-color: var(--db-cta-bg); color: var(--db-charcoal); }
.db-icon { color: var(--db-akzent); font-size: 20px; line-height: 1; flex-shrink: 0; }
.db-option.db-aktiv .db-icon { color: var(--db-cta-text); }
.db-gewaehlt { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: var(--db-weiss); border: 1px solid var(--db-sand); border-radius: 10px; padding: 3px 14px; font-size: 14px; }
.db-aendern { background: none; border: none; color: var(--db-akzent); text-decoration: underline; cursor: pointer; font-size: 14px; min-height: 44px; }
.db-kontakt { display: flex; flex-direction: column; gap: 14px; }
/* Der Abstand kommt hier schon aus dem gap – ohne eigenen Rand rückt der Absenden-Knopf weiter nach oben. */
.db-kontakt .db-legende { margin-bottom: 0; }
/* Vor- und Nachname stehen auch auf dem Handy nebeneinander (kürzerer Schritt 2).
   Der Nachname bleibt Pflicht: scripts/kundenabgleich.ts ordnet Anfragen nur über
   Vor- UND Nachname einer zahlenden Kundin zu. */
.db-namen { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: end; }
.db-namen > * { min-width: 0; }
.db-label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 500; color: var(--db-charcoal); }
.db-optional { color: var(--db-taupe); font-weight: 400; }
.db-input, .db-textarea { font-size: 16px; min-height: 48px; padding: 12px 14px; border: 1.5px solid var(--db-sand); border-radius: 10px; background: var(--db-weiss); color: var(--db-charcoal); width: 100%; }
.db-textarea { resize: vertical; min-height: 96px; }
.db-input::placeholder, .db-textarea::placeholder { color: var(--db-taupe); opacity: .6; }
.db-input:focus, .db-textarea:focus, .db-option:focus-visible, .db-cta:focus-visible, .db-skip:focus-visible, .db-chip:focus-visible { outline: 2px solid var(--db-akzent); outline-offset: 2px; }
.db-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.db-chip { min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1.5px solid var(--db-sand); background: var(--db-weiss); color: var(--db-charcoal); font-size: 14px; font-weight: 500; cursor: pointer; transition: all .15s; }
.db-chip:hover { border-color: var(--db-cta-bg); }
.db-chip-aktiv { background: var(--db-cta-bg); border-color: var(--db-cta-bg); color: var(--db-cta-text); }
.db-mehr-angaben { display: flex; align-items: center; gap: 6px; background: none; border: none; padding: 0; min-height: 44px; font-size: 14px; font-weight: 500; color: var(--db-akzent); text-align: left; cursor: pointer; }
.db-mehr-angaben > span[aria-hidden] { font-size: 18px; line-height: 1; }
.db-check { display: flex; align-items: flex-start; gap: 10px; font-size: 13px; font-weight: 400; color: var(--db-taupe); cursor: pointer; line-height: 1.45; min-height: 44px; padding: 4px 0; }
.db-check input { width: 20px; height: 20px; margin-top: 1px; flex-shrink: 0; accent-color: var(--db-akzent); cursor: pointer; }
.db-cta { background: var(--db-cta-bg); color: var(--db-cta-text); border: none; border-radius: 999px; min-height: 52px; padding: 14px 20px; font-size: 16px; font-weight: 600; cursor: pointer; transition: filter .15s, transform .1s; }
.db-cta:hover { filter: brightness(0.96); }
.db-cta:disabled { opacity: .6; cursor: default; transform: none; }
.db-kontakt .db-gewaehlt { padding: 0 4px 0 12px; min-height: 0; background: transparent; }
/* Kontakt-Schritt: Felder klar erkennbar (weiß mit kräftigem Rand) und mit Haken bei richtiger Angabe. */
.db-kontakt .db-label { font-size: 15px; font-weight: 600; }
.db-feld { position: relative; display: block; }
.db-kontakt .db-input { background: #ffffff; border: 2px solid rgba(91,83,70,.55); min-height: 54px; font-size: 17px; padding: 12px 46px 12px 14px; border-radius: 12px; box-shadow: inset 0 1px 2px rgba(0,0,0,.05); transition: border-color .15s, box-shadow .15s; }
.db-kontakt .db-input:focus { outline: none; border-color: rgb(var(--db-ink)); box-shadow: 0 0 0 4px rgba(212,198,166,.55); }
.db-feld-gut .db-input, .db-kontakt .db-feld-gut .db-input:focus { border-color: #2f7d4f; }
.db-feld-fehlt .db-input { border-color: #b3261e; background: #fff7f6; }
.db-feld-ok { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 24px; height: 24px; border-radius: 999px; background: #2f7d4f; color: #ffffff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; pointer-events: none; animation: db-rein .2s ease; }
.db-dunkel .db-kontakt .db-input { background: rgba(255,255,255,.08); border-color: rgba(255,255,255,.55); color: #ffffff; }
.db-kontakt-kopf { display: flex; flex-direction: column; gap: 4px; }
.db-teresa-kopf { flex-direction: row; align-items: center; gap: 14px; }
.db-teresa-bild { width: 64px; height: 64px; flex: none; border-radius: 50%; object-fit: cover; border: 2px solid var(--db-sand); }
.db-teresa-name { display: block; font-size: 13px; font-style: normal; font-weight: 600; color: var(--db-charcoal); margin-top: 2px; }
.db-dunkel .db-teresa-name { color: inherit; }
.db-oder { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--db-taupe); }
.db-oder::before, .db-oder::after { content: ""; flex: 1; height: 1px; background: var(--db-sand); }
.db-wa-knopf { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 54px; border-radius: 999px; border: 2px solid #1f8f4e; background: #fff; color: #17663a; font-size: 16px; font-weight: 600; text-decoration: none; }
.db-wa-knopf:hover { background: #f1faf4; }
.db-dunkel .db-wa-knopf { background: transparent; color: #8fd3a8; border-color: #8fd3a8; }
.db-kontakt-sub { font-size: 14px; line-height: 1.45; color: var(--db-taupe); margin: 0; }
.db-adresse-ok { font-size: 14px; font-weight: 600; color: #2f7d4f; margin: 0 0 4px; }
.db-dunkel .db-adresse-ok { color: #8fd3a8; }
.db-adresse-zeile { display: grid; grid-template-columns: 7.5em 1fr; gap: 10px; }
.db-spaeter { background: none; border: none; min-height: 44px; font-size: 14px; color: var(--db-taupe); text-decoration: underline; cursor: pointer; align-self: center; }
.db-wa-weg { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; font-size: 14px; color: var(--db-charcoal); text-decoration: none; border: 1px solid var(--db-sand); border-radius: 999px; padding: 8px 16px; }
.db-wa-weg strong { text-decoration: underline; text-underline-offset: 3px; }
.db-dunkel .db-wa-weg { color: inherit; }
.db-microcopy { font-size: 13px; color: var(--db-taupe); text-align: center; margin: 0; }
.db-beispiel { margin: 4px 0 0; padding: 10px; background: var(--db-weiss); border: 1px solid var(--db-sand); border-radius: var(--db-radius); }
.db-beispiel-bilder { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; max-width: 320px; margin: 0 auto; }
.db-beispiel-bild { position: relative; aspect-ratio: 4 / 5; border-radius: 10px; overflow: hidden; }
.db-beispiel-marke { position: absolute; left: 6px; bottom: 6px; background: rgba(44,44,44,.75); color: #fff; font-size: 11px; padding: 2px 8px; border-radius: 999px; }
.db-beispiel-text { margin: 8px 0 0; font-size: 13px; color: var(--db-taupe); text-align: center; }
.db-skip { background: none; border: none; color: var(--db-taupe); cursor: pointer; font-size: 14px; text-decoration: underline; min-height: 44px; }
.db-aktionen { display: flex; align-items: center; gap: 16px; margin-top: 14px; }
.db-vertrauen { margin-top: 6px; border-top: 1px solid var(--db-sand); padding-top: 14px; }
.db-vertrauen-zitat { font-style: italic; color: var(--db-charcoal); margin: 0; }
.db-vertrauen-name { color: var(--db-akzent); font-size: 14px; margin: 2px 0 10px; }
.db-vertrauen-liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: var(--db-taupe); }
.db-fehler { margin: 14px 0; padding: 10px 14px; border-radius: 10px; background: rgba(179,38,30,0.1); color: #b3261e; font-size: 14px; border: 1px solid rgba(179,38,30,0.25); }
.db-fehler p { margin: 0; }
.db-fehler-fallback { margin-top: 6px !important; font-size: 13px; }
.db-fehler-fallback a { color: #b3261e; font-weight: 600; text-decoration: underline; }
.db-info { margin-top: 14px; padding: 10px 14px; border-radius: 10px; background: rgba(0,0,0,0.04); color: var(--db-taupe); font-size: 14px; border: 1px solid var(--db-sand); }
.db-turnstile { margin-top: 4px; }
.db-turnstile:empty { margin-top: 0; }
.db-fertig { text-align: center; padding: 16px 0; }
.db-fertig-haken { width: 56px; height: 56px; border-radius: 999px; margin: 0 auto 14px; display: flex; align-items: center; justify-content: center; font-size: 28px; background: var(--db-cta-bg); color: var(--db-cta-text); animation: db-pop .3s ease; }
@keyframes db-pop { 0% { transform: scale(0.6); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
.db-fertig-titel { font-size: 22px; font-weight: 600; margin: 0 0 8px; color: var(--db-charcoal); }
.db-fertig-text { color: var(--db-charcoal); margin: 0; }
.db-honeypot { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
@media (prefers-reduced-motion: reduce) {
  .db-option, .db-cta, .db-kreis, .db-zeile, .db-fertig-haken, .db-chip, .db-sichtbar .db-karte { transition: none; animation: none; }
}
`
