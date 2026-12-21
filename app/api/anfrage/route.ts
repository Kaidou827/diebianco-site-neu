import { type NextRequest, NextResponse } from "next/server"
import { FELDER } from "@/lib/hubspot/schema"
import {
  anfrageHerkunft,
  behandlungLabel,
  faelligkeitTimestamp,
  leadQualitaet,
  leadWertProxy,
  normalisiereTelefonE164,
  prioritaetFuerBehandlung,
  pruefeTelefon,
  zeitraumLabel,
  trenneName,
} from "@/lib/lead-logic"
import {
  aktualisiereKontakt,
  erstelleAufgabe,
  erstelleKontakt,
  hubspotKonfiguriert,
  kontaktDeepLink,
  leseKontakt,
  sucheKontaktId,
  sucheKontaktIdPerTelefon,
} from "@/lib/hubspot"
import { eingangsbestaetigung, salonBenachrichtigung } from "@/lib/email-texts"
import { sendeMail, MAIL_EMPFAENGER, MAIL_REPLYTO } from "@/lib/mailer"
import { waTerminBestaetigungLink } from "@/lib/whatsapp"
import { erzeugeNachtragToken, pruefeNachtragToken } from "@/lib/nachtrag-token"
import { berechneWiederkehr } from "@/lib/wiederkehr"
import { normalisiereSeite, tagBerlin, zaehlerFeld, type MessQuelle } from "@/lib/messung"
import { erhoeheZaehler, messungAktiv } from "@/lib/messung-speicher"

/**
 * POST /api/anfrage
 * ─────────────────────────────────────────────────────────────────────────
 * Backend der zweiphasigen Terminanfrage. HubSpot Starter hat keine Workflows,
 * deshalb passiert die Lead-Aufbereitung vollständig hier:
 *
 *   Welle 1  Kontakt per E-Mail upserten, alle Infos strukturiert setzen,
 *            Rückruf-Aufgabe für Teresa anlegen, Eingangsbestätigung an die
 *            Kundin senden + Salon benachrichtigen.
 *   Welle 2  (nur Deep-Variante) je Antwort ein PATCH auf die bestehende
 *            Kontakt-ID – wer abbricht, hinterlässt trotzdem alles bis dahin.
 *
 * Alle HubSpot-Zugriffe laufen über lib/hubspot.ts. Portal 146440145.
 * ─────────────────────────────────────────────────────────────────────────
 */

// Owner (Teresa) – als ENV überschreibbar, Default lt. Vorgabe.
const OWNER_ID = process.env.HUBSPOT_DEFAULT_OWNER_ID || "81184186"

// Idempotenz-Fenster: identische Anfrage innerhalb dieser Zeit → keine zweite
// Aufgabe/Mail (Serverless-tauglich, da am Kontakt hinterlegt statt In-Memory).
const IDEMPOTENZ_MS = 5 * 60 * 1000

/** Nur diese Property-Namen dürfen aus Welle 2 (Formular) geschrieben werden. */
const ERLAUBTE_FELDER = new Set(FELDER.filter((f) => f.welle !== "workflow").map((f) => f.hubspotName))

// ── Cloudflare Turnstile ────────────────────────────────────────────────────
async function turnstileGueltig(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn("TURNSTILE_SECRET_KEY fehlt; überspringe CAPTCHA-Prüfung.")
    return true
  }
  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.append("remoteip", ip)
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  })
  const json = (await res.json()) as { success?: boolean }
  return Boolean(json.success)
}

/**
 * Server-Fehler bei einer Anfrage anonym mitzählen (nur Art, Seite, grobe
 * Herkunft, Gerät – keine Daten der Kundin). Erscheint in der Morgen-Mail
 * „Messung diebianco.de" ganz oben als ACHTUNG. Darf nie selbst scheitern.
 */
async function zaehleServerFehler(
  detail: "mail_versand" | "hubspot",
  quelleSeite: string,
  tracking: Record<string, unknown>,
  userAgent: string,
): Promise<void> {
  try {
    if (!messungAktiv()) return
    const t = (k: string) => String(tracking[k] ?? "").trim().toLowerCase()
    let quelle: MessQuelle = "sonstige"
    if (t("gclid") || t("gbraid") || t("wbraid")) quelle = "google_ads"
    else if (t("fbclid") || ["facebook", "instagram", "fb", "ig", "meta"].includes(t("utm_source")))
      quelle = t("utm_medium") === "paid" || t("utm_medium") === "cpc" ? "meta_ads" : "meta"
    const geraet = /Mobi|Android|iPhone/i.test(userAgent) ? "mobil" : "desktop"
    await erhoeheZaehler(
      tagBerlin(new Date()),
      zaehlerFeld({ ereignis: "formular_fehler", seite: normalisiereSeite(quelleSeite), quelle, geraet, detail }),
    )
  } catch (err) {
    console.warn("[anfrage] Server-Fehler nicht gezählt:", err instanceof Error ? err.message : err)
  }
}

/** Datetime-Property (HubSpot: epoch-ms oder ISO) → ms, sonst null. */
function parseHubspotDatetime(wert: string | null | undefined): number | null {
  if (!wert) return null
  const alsZahl = Number(wert)
  if (Number.isFinite(alsZahl) && alsZahl > 0) return alsZahl
  const alsDatum = Date.parse(wert)
  return Number.isNaN(alsDatum) ? null : alsDatum
}

/** Ganzzahl aus einer HubSpot-Zahl-Property (leer/ungültig → 0). */
function parseGanzzahl(wert: string | null | undefined): number {
  const n = Number(String(wert ?? "").replace(/[^\d-]/g, ""))
  return Number.isFinite(n) ? n : 0
}

// ── Welle 1: Kontakt anlegen/aktualisieren + Aufgabe + Mails ─────────────────
async function handleWelle1(body: Record<string, unknown>, ip: string, userAgent = ""): Promise<NextResponse> {
  // Das Formular hat ein Feld „Vor- und Nachname"; getrennt wird hier.
  const { firstname, lastname } = trenneName(String(body.firstname || ""), String(body.lastname || ""))
  const phoneRoh = String(body.phone || "").trim()
  const email = String(body.email || "").trim()
  const extra = (body.extra || {}) as Record<string, unknown>

  const wunschBehandlung = String(body.wunsch_behandlung || "").trim()
  const wunschzeitraum = String(body.wunschzeitraum ?? extra.wunschzeitraum ?? "").trim()
  const whatsappOk = String(body.whatsapp_ok || "").trim()
  const nachricht = String(body.nachricht ?? extra.anmerkung_kundin ?? "").trim()
  const quelleSeite = String(body.quelle_seite || "").trim() || "/kontakt"
  const einwilligungMarketing = Boolean(body.einwilligung_marketing)
  const tracking = (body.tracking || {}) as Record<string, unknown>

  // Pflicht: Name und Telefon. E-Mail und Nachname sind freiwillig.
  if (!firstname || !phoneRoh) {
    return NextResponse.json(
      { ok: false, message: "Name und Handynummer sind erforderlich." },
      { status: 400 },
    )
  }

  // Anti-Spam: Honeypot immer prüfen (billig, unabhängig von Turnstile).
  if (String(body.honeypot || "").trim().length > 0) {
    return NextResponse.json({ ok: false, message: "Anfrage konnte nicht validiert werden." }, { status: 400 })
  }
  if (body.spamProtectionRequired) {
    const turnstileToken = String(body.turnstileToken || "")
    if (!turnstileToken) {
      return NextResponse.json({ ok: false, message: "Bitte CAPTCHA-Validierung abschliessen." }, { status: 400 })
    }
    if (!(await turnstileGueltig(turnstileToken, ip))) {
      return NextResponse.json({ ok: false, message: "CAPTCHA-Validierung fehlgeschlagen." }, { status: 400 })
    }
  } else if (body.turnstileTimeout) {
    // Client hat bis zu 10 s vergeblich auf ein Turnstile-Token gewartet und dann
    // ohne abgesendet. Lead trotzdem annehmen, aber markieren – nie einen Lead verlieren.
    console.warn("[anfrage] ohne_turnstile – Client-Token-Timeout, Lead ohne CAPTCHA angenommen")
  }

  const jetzt = new Date()
  const phoneE164 = normalisiereTelefonE164(phoneRoh)
  const telefonPruefung = pruefeTelefon(phoneRoh)
  const prioritaet = prioritaetFuerBehandlung(wunschBehandlung)
  const leadWert = leadWertProxy(wunschBehandlung)
  const qualitaet = leadQualitaet(prioritaet, wunschzeitraum)
  // Herkunft (Seite + Anzeige) für Salon-Mail und Rückruf-Aufgabe – unabhängig
  // davon, ob die Attribution-Properties in HubSpot existieren.
  const herkunft = anfrageHerkunft(quelleSeite, tracking)

  // ── Properties (server-kontrolliert) ──
  const properties: Record<string, string> = {
    firstname,
    phone: phoneE164 || phoneRoh,
    hubspot_owner_id: OWNER_ID,
    prioritaet,
    lead_qualitaet: qualitaet,
    lead_wert_proxy: String(leadWert),
    quelle_seite: quelleSeite,
  }
  if (email) properties.email = email
  if (lastname) properties.lastname = lastname
  if (wunschBehandlung) properties.wunsch_behandlung = wunschBehandlung
  if (wunschzeitraum) properties.wunschzeitraum = wunschzeitraum
  if (whatsappOk) properties.whatsapp_ok = whatsappOk
  if (nachricht) properties.nachricht_anfrage = nachricht
  // Kampagnen-Attribution → gleichnamige Properties (existieren in HubSpot).
  for (const key of ["gclid", "utm_source", "utm_medium", "utm_campaign"] as const) {
    const v = String(tracking[key] ?? body[key] ?? "").trim()
    if (v) properties[key] = v
  }
  // Neue/optionale Attribution nur schreiben, wenn die Property in HubSpot
  // existiert UND via ENV HUBSPOT_ATTR_EXTRA (kommagetrennt) scharf geschaltet
  // ist – sonst nur loggen, damit eine fehlende Property die Anfrage NIE
  // fehlschlagen lässt. Anzulegende Properties: utm_content, fbclid, landingpage, referrer.
  const attrExtraErlaubt = new Set(
    (process.env.HUBSPOT_ATTR_EXTRA || "").split(/[;,]/).map((s) => s.trim()).filter(Boolean),
  )
  const nurLog: Record<string, string> = {}
  for (const key of ["utm_content", "fbclid", "landingpage", "referrer", "gbraid", "wbraid", "utm_term"] as const) {
    const v = String(tracking[key] ?? body[key] ?? "").trim()
    if (!v) continue
    if (attrExtraErlaubt.has(key)) properties[key] = v
    else nurLog[key] = v
  }
  if (Object.keys(nurLog).length) console.log("Attribution (Property fehlt/aus, nur Log):", nurLog)
  // Marketing-Einwilligung nur SETZEN, nie automatisch widerrufen.
  if (einwilligungMarketing) {
    properties.einwilligung_marketing = "true"
    properties.einwilligung_zeitpunkt = String(jetzt.getTime())
  }

  // ── Upsert + Idempotenz + Wiederkehr-Erkennung (reine Logik: lib/wiederkehr) ──
  let contactId: string | null = null
  // Hinweis für Teresa, falls der Treffer NICHT über die E-Mail, sondern über
  // die Telefonnummer kam (andere Anfrage-Mail als am Kontakt hinterlegt).
  let abweichendeMailHinweis = ""
  let ergebnis = berechneWiederkehr({
    existiert: false, altStatus: "", letzteBestaetigungMs: null, anzahlAlt: 0,
    terminDatumMs: null, jetztMs: jetzt.getTime(), idempotenzMs: IDEMPOTENZ_MS,
  })
  try {
    if (!hubspotKonfiguriert()) throw new Error("HUBSPOT_PRIVATE_APP_TOKEN fehlt.")
    // 1. Primär per E-Mail. 2. Kein Treffer → Rückfalllinie Telefonnummer, damit
    //    eine erneute Anfrage mit ANDERER E-Mail keine Dublette erzeugt.
    let vorhandeneId = email ? await sucheKontaktId(email) : null
    let perTelefonGefunden = false
    if (!vorhandeneId && phoneE164) {
      const perTel = await sucheKontaktIdPerTelefon(phoneE164)
      if (perTel) {
        vorhandeneId = perTel
        perTelefonGefunden = true
      }
    }
    if (vorhandeneId) {
      const alt = await leseKontakt(vorhandeneId, [
        "email",
        "eingangsbestaetigung_gesendet",
        "lead_status_intern",
        "termin_datum",
        "anzahl_anfragen",
        "wunsch_behandlung",
      ])
      ergebnis = berechneWiederkehr({
        existiert: true,
        altStatus: alt.lead_status_intern || "",
        letzteBestaetigungMs: parseHubspotDatetime(alt.eingangsbestaetigung_gesendet),
        anzahlAlt: parseGanzzahl(alt.anzahl_anfragen),
        terminDatumMs: parseHubspotDatetime(alt.termin_datum),
        jetztMs: jetzt.getTime(),
        idempotenzMs: IDEMPOTENZ_MS,
        // Andere Behandlung binnen 5 Min = zweite echte Anfrage, kein Doppelklick.
        altBehandlung: alt.wunsch_behandlung || "",
        neueBehandlung: wunschBehandlung,
      })
      // Status-Reset/neue Felder nur außerhalb des Duplikatfensters (dann leer).
      // termin_datum bleibt unangetastet.
      Object.assign(properties, ergebnis.properties)
      // Telefon-Treffer mit abweichender E-Mail: die am Kontakt hinterlegte
      // primäre E-Mail NICHT überschreiben (sonst ginge sie verloren) – stattdessen
      // Teresa auf die neue Adresse hinweisen. Nichts geht verloren.
      const altEmail = (alt.email || "").trim()
      if (perTelefonGefunden && email && altEmail && altEmail.toLowerCase() !== email.toLowerCase()) {
        delete properties.email
        abweichendeMailHinweis =
          `Über die Telefonnummer einem bestehenden Kontakt zugeordnet (als Wiederanfrage zusammengeführt). ` +
          `Neue Anfrage kam mit E-Mail ${email}; am Kontakt hinterlegt bleibt ${altEmail}.`
      }
      await aktualisiereKontakt(vorhandeneId, properties)
      contactId = vorhandeneId
    } else {
      Object.assign(properties, ergebnis.properties)
      contactId = await erstelleKontakt(properties)
    }
  } catch (err) {
    // HubSpot-Fehler dürfen den Lead nicht verschlucken → Salon-Mail folgt unten.
    console.error("Welle 1: HubSpot-Upsert fehlgeschlagen:", err)
  }

  const istDuplikat = ergebnis.istDuplikat

  // Hinweise für wiederkehrende Kundinnen (für Rückruf-Aufgabe + Salon-Mail).
  const wiederHinweise: string[] = []
  if (ergebnis.wiederkehrend) {
    wiederHinweise.push(
      `Wiederkehrende Kundin – vorheriger Status: ${ergebnis.vorherigerStatus || "—"}, Anfrage Nr. ${ergebnis.anzahlAnfragen}`,
    )
    if (ergebnis.terminInZukunft && ergebnis.terminDatumMs != null) {
      const terminStr = new Intl.DateTimeFormat("de-DE", {
        timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short",
      }).format(new Date(ergebnis.terminDatumMs))
      wiederHinweise.push(
        `Achtung: Termin am ${terminStr} ist bereits eingetragen – geht es um Verschieben oder eine Zusatzleistung?`,
      )
    }
    // Hinweis auf mögliche offene Rückruf-Aufgabe (generisch – ohne Task-Suche per Association).
    if (ergebnis.offeneAufgabeMoeglich) {
      wiederHinweise.push("Hinweis: evtl. noch eine offene Rückruf-Aufgabe vorhanden – bitte eine davon schließen.")
    }
  }

  // Telefon-Zusammenführung immer anzeigen – auch wenn der Kontakt nicht als
  // „wiederkehrend" erkannt wurde (z. B. Rumpf-Kontakt ohne Status).
  if (abweichendeMailHinweis) wiederHinweise.push(abweichendeMailHinweis)

  // Telefonnummer, die Teresa so vermutlich nicht erreicht (zu kurz/zu lang).
  if (!telefonPruefung.ok) {
    wiederHinweise.push(
      `Telefonnummer wirkt unvollständig oder falsch (${phoneE164 || phoneRoh})${email ? " – bitte zusätzlich per E-Mail melden." : " – keine E-Mail angegeben."}`,
    )
  }

  // Bei erkanntem Duplikat: keine zweite Aufgabe, keine zweite Mail.
  if (istDuplikat) {
    console.warn(`Welle 1: Duplikat für ${email || "(ohne E-Mail, per Telefon)"} innerhalb ${IDEMPOTENZ_MS / 1000}s – Aufgabe/Mail übersprungen.`)
    return NextResponse.json({ ok: true, contactId: contactId ?? undefined, duplicate: true })
  }

  // ── Rückruf-Aufgabe (nur wenn Kontakt existiert) ──
  if (contactId) {
    const behandlung = behandlungLabel(wunschBehandlung)
    const zeitraum = zeitraumLabel(wunschzeitraum) || "kein Zeitraum angegeben"
    const wa = whatsappOk === "ja_gerne" ? "Ja" : whatsappOk === "lieber_anrufen" ? "Nein" : "—"
    const eingangStr = new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short",
    }).format(jetzt)
    const prioMap: Record<string, "HIGH" | "MEDIUM" | "LOW"> = { hoch: "HIGH", mittel: "MEDIUM", niedrig: "LOW" }
    const faellig = faelligkeitTimestamp(jetzt)

    // WhatsApp-Entwurf für Teresas manuelle Terminbestätigung (nur mit gültiger Nummer).
    const waTermin = waTerminBestaetigungLink({ vorname: firstname, behandlungLabel: behandlung, phoneE164 })
    const aufgabeBody = [
      ...(wiederHinweise.length ? [...wiederHinweise, ""] : []),
      `Telefon: ${phoneE164 || phoneRoh}`,
      `WhatsApp: ${wa}`,
      `Nachricht: ${nachricht || "—"}`,
      `Priorität: ${prioritaet}`,
      `Eingang: ${eingangStr}`,
      ...(herkunft.anzeige ? [`Anzeige: ${herkunft.anzeige}`] : []),
      `Quelle: ${herkunft.quelle}`,
    ]
    if (waTermin) aufgabeBody.push(`Terminbestätigung per WhatsApp: ${waTermin}`)

    const aufgabe = await erstelleAufgabe({
      contactId,
      subject: `${ergebnis.wiederkehrend ? "Wieder da: " : ""}Rückruf: ${firstname} – ${behandlung} – Wunsch: ${zeitraum}`,
      body: aufgabeBody.join("\n"),
      timestampMs: faellig,
      // Erinnerung zur Fälligkeit → Teresa bekommt einen Push.
      reminderMs: faellig,
      priority: prioMap[prioritaet] || "MEDIUM",
      ownerId: OWNER_ID,
    })
    if (!aufgabe.ok) {
      console.error(`Welle 1: Aufgabe nicht angelegt (Status ${aufgabe.status ?? "?"}): ${aufgabe.fehler ?? ""}`)
    }
  }

  // ── Salon-Benachrichtigung (ein zweiter Versuch, wenn der erste scheitert) ──
  const salonInhalt = salonBenachrichtigung({
    firstname, lastname, phoneE164: phoneE164 || phoneRoh, email,
    behandlung: wunschBehandlung, wunschzeitraum, nachricht,
    prioritaet, leadQualitaet: qualitaet, leadWert, whatsappOk,
    eingang: new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short",
    }).format(jetzt),
    deepLink: contactId ? kontaktDeepLink(contactId) : "(Kontakt konnte nicht in HubSpot gespeichert werden)",
    hinweise: wiederHinweise,
    quelle: herkunft.quelle,
    anzeige: herkunft.anzeige,
  })
  let salonMailOk = false
  for (let versuch = 1; versuch <= 2 && !salonMailOk; versuch++) {
    try {
      salonMailOk = await sendeMail({ to: MAIL_EMPFAENGER, replyTo: email || undefined, inhalt: salonInhalt })
      if (!salonMailOk) break // SMTP nicht eingerichtet – ein zweiter Versuch hilft nicht
    } catch (mailErr) {
      console.error(`Salon-Benachrichtigung fehlgeschlagen (Versuch ${versuch}):`, mailErr)
      if (versuch === 1) await new Promise((r) => setTimeout(r, 1500))
    }
  }

  if (!salonMailOk) await zaehleServerFehler("mail_versand", quelleSeite, tracking, userAgent)
  if (!contactId) await zaehleServerFehler("hubspot", quelleSeite, tracking, userAgent)

  // Weder in HubSpot noch per Mail gesichert → NICHT „Erfolg" melden. Die
  // Kundin sieht dann die Fehlermeldung mit WhatsApp- und Telefon-Link.
  if (!salonMailOk && !contactId) {
    console.error("[anfrage] NICHT GESICHERT: HubSpot und Salon-Mail fehlgeschlagen", {
      seite: quelleSeite,
      behandlung: wunschBehandlung,
    })
    return NextResponse.json(
      {
        ok: false,
        message:
          "Deine Anfrage konnte gerade nicht übermittelt werden. Bitte schreib uns kurz per WhatsApp oder ruf an.",
      },
      { status: 502 },
    )
  }

  // ── Eingangsbestätigung an die Kundin (best effort, nur mit E-Mail) ──
  if (email) try {
    await sendeMail({
      to: email,
      replyTo: MAIL_REPLYTO,
      inhalt: eingangsbestaetigung({ firstname, behandlung: wunschBehandlung, wunschzeitraum, whatsappOk }),
    })
    // Erst nach erfolgreichem Versand markieren (steuert die Idempotenz).
    if (contactId) {
      try {
        await aktualisiereKontakt(contactId, { eingangsbestaetigung_gesendet: String(Date.now()) })
      } catch (patchErr) {
        console.error("Konnte eingangsbestaetigung_gesendet nicht setzen:", patchErr)
      }
    }
  } catch (mailErr) {
    console.error("Eingangsbestätigung fehlgeschlagen:", mailErr)
  }

  // Erfolg auch dann, wenn HubSpot ausfiel (Lead ist per Salon-Mail gesichert)
  // oder die Kundinnen-Mail scheiterte.
  return NextResponse.json({
    ok: true,
    contactId: contactId ?? undefined,
    nachtragToken: contactId ? erzeugeNachtragToken(contactId) || undefined : undefined,
  })
}

// ── Welle 3: freiwillige Angaben nach dem Absenden ──────────────────────────
// Im Formular stehen nur Behandlung, Name und Handy (Wunsch von Teresa). Danach
// fragt die Danke-Seite freiwillig nach E-Mail (für die Bestätigung) und
// Adresse. Nur mit dem Schlüssel aus Welle 1 (lib/nachtrag-token.ts).
async function handleWelle3(body: Record<string, unknown>): Promise<NextResponse> {
  const contactId = String(body.contactId || "").trim()
  const email = String(body.email || "").trim()
  const strasse = String(body.strasse || "").trim().slice(0, 120)
  const plz = String(body.plz || "").trim().slice(0, 10)
  const ort = String(body.ort || "").trim().slice(0, 80)
  if (!contactId || !pruefeNachtragToken(contactId, String(body.token || ""))) {
    return NextResponse.json({ ok: false, message: "Für diese Anfrage geht das nicht mehr." }, { status: 403 })
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, message: "Die E-Mail-Adresse stimmt so nicht. Bitte prüfen." }, { status: 400 })
  }
  if (plz && !/^\d{5}$/.test(plz)) {
    return NextResponse.json({ ok: false, message: "Die Postleitzahl hat 5 Ziffern. Bitte prüfen." }, { status: 400 })
  }
  if (!email && !strasse && !plz && !ort) {
    return NextResponse.json({ ok: false, message: "Bitte etwas eintragen oder „Nein, danke“ wählen." }, { status: 400 })
  }
  if (!hubspotKonfiguriert()) {
    return NextResponse.json({ ok: false, message: "Serverkonfiguration unvollständig." }, { status: 500 })
  }

  let alt: Record<string, string | null>
  try {
    alt = await leseKontakt(contactId, [
      "email", "firstname", "eingangsbestaetigung_gesendet", "wunsch_behandlung", "wunschzeitraum", "whatsapp_ok",
    ])
  } catch (err) {
    console.error("Welle 3: Kontakt nicht lesbar:", err)
    return NextResponse.json({ ok: false, message: "Konnte nicht gespeichert werden." }, { status: 502 })
  }

  const updates: Record<string, string> = {}
  if (strasse) updates.address = strasse
  if (plz) updates.zip = plz
  if (ort) updates.city = ort
  // Eine vorhandene E-Mail am Kontakt nie überschreiben.
  if (email && !(alt.email || "").trim()) updates.email = email
  if (Object.keys(updates).length) {
    try {
      await aktualisiereKontakt(contactId, updates)
    } catch (err) {
      // Z. B. E-Mail gehört schon zu einem anderen Kontakt: ohne E-Mail erneut versuchen.
      console.error("Welle 3: Speichern fehlgeschlagen:", err)
      delete updates.email
      if (Object.keys(updates).length) {
        try {
          await aktualisiereKontakt(contactId, updates)
        } catch (err2) {
          console.error("Welle 3: Adresse nicht gespeichert:", err2)
          return NextResponse.json({ ok: false, message: "Konnte nicht gespeichert werden." }, { status: 502 })
        }
      }
    }
  }

  // Bestätigung nur einmal je Anfrage.
  if (email && !(alt.eingangsbestaetigung_gesendet || "").trim()) {
    try {
      await sendeMail({
        to: email,
        replyTo: MAIL_REPLYTO,
        inhalt: eingangsbestaetigung({
          firstname: alt.firstname || "",
          behandlung: alt.wunsch_behandlung || "",
          wunschzeitraum: alt.wunschzeitraum || "",
          whatsappOk: alt.whatsapp_ok || "",
        }),
      })
      await aktualisiereKontakt(contactId, { eingangsbestaetigung_gesendet: String(Date.now()) }).catch((e) =>
        console.error("Welle 3: eingangsbestaetigung_gesendet nicht gesetzt:", e),
      )
    } catch (mailErr) {
      console.error("Welle 3: Bestätigung fehlgeschlagen:", mailErr)
    }
  }
  return NextResponse.json({ ok: true })
}

// ── Welle 2: einzelne Antwort auf bestehende Kontakt-ID schreiben ───────────
async function handleWelle2(body: Record<string, unknown>): Promise<NextResponse> {
  const contactId = String(body.contactId || "").trim()
  const updates = (body.updates || {}) as Record<string, unknown>
  if (!contactId) {
    return NextResponse.json({ ok: false, message: "contactId fehlt." }, { status: 400 })
  }

  const properties: Record<string, string> = {}
  for (const [name, value] of Object.entries(updates)) {
    if (ERLAUBTE_FELDER.has(name) && value != null && String(value).length > 0) {
      properties[name] = String(value)
    }
  }
  if (Object.keys(properties).length === 0) {
    return NextResponse.json({ ok: false, message: "Keine gültigen Felder zum Speichern." }, { status: 400 })
  }
  if (!hubspotKonfiguriert()) {
    return NextResponse.json({ ok: false, message: "Serverkonfiguration unvollständig." }, { status: 500 })
  }

  try {
    await aktualisiereKontakt(contactId, properties)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("Welle 2 Fehler:", err)
    return NextResponse.json({ ok: false, message: "Antwort konnte nicht gespeichert werden." }, { status: 502 })
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim()
    const welle = Number(body.welle)
    if (welle === 1) return await handleWelle1(body, ip, request.headers.get("user-agent") ?? "")
    if (welle === 2) return await handleWelle2(body)
    if (welle === 3) return await handleWelle3(body)
    return NextResponse.json({ ok: false, message: "Ungültige oder fehlende Welle." }, { status: 400 })
  } catch (err) {
    console.error("Serverfehler /api/anfrage:", err)
    return NextResponse.json({ ok: false, message: "Server-Fehler beim Verarbeiten der Anfrage." }, { status: 500 })
  }
}
