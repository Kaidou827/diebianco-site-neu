"use client"

/**
 * components/EmailNachtrag.tsx
 * ─────────────────────────────────────────────────────────────────────────
 * Nach dem Absenden: freiwillig E-Mail (für die Bestätigung) und Adresse.
 * Im Formular selbst stehen nur Behandlung, Name und Handy (Wunsch von Teresa).
 * Die Anfrage ist dann schon bei Teresa; das hier ist nur ein Zusatz.
 *
 * Die Daten (Kontakt-ID und Schlüssel aus Welle 1, lib/nachtrag-token.ts) legt das
 * Formular kurz in sessionStorage ab (Schlüssel NACHTRAG_KEY). Nach dem
 * Eintragen oder „Nein, danke" wird der Schlüssel gelöscht. Ohne Schlüssel
 * zeigt die Komponente nichts.
 *
 * Zählung (anonym): formular_feld/email_nachtrag bzw. adresse_nachtrag, wenn gespeichert.
 * ─────────────────────────────────────────────────────────────────────────
 */

import type React from "react"
import { useEffect, useState } from "react"
import { zaehle } from "@/lib/messung"

const STIL = `.db-nachtrag { display: flex; flex-direction: column; gap: 10px; text-align: left; background: #F5F1E8; color: #2C2C2C; border: 1px solid #D4C6A6; border-radius: 14px; padding: 18px; margin: 0 0 24px; font-family: var(--db-font, Georgia, serif); }
.db-nachtrag-titel { font-size: 17px; font-weight: 600; margin: 0; }
.db-nachtrag-text { font-size: 14px; margin: 0; color: #5f5a52; }
.db-nachtrag-label { display: flex; flex-direction: column; gap: 6px; font-size: 15px; font-weight: 600; min-width: 0; }
.db-nachtrag-label span { font-weight: 400; color: #5f5a52; font-size: 13px; }
.db-nachtrag-zeile { display: grid; grid-template-columns: 7.5em 1fr; gap: 10px; }
.db-nachtrag-input { width: 100%; min-height: 48px; font-size: 16px; padding: 10px 14px; border: 2px solid rgba(91,83,70,.55); border-radius: 12px; background: #fff; color: #2C2C2C; font-weight: 400; }
.db-nachtrag-fehler { font-size: 14px; color: #9b2c2c; margin: 0; }
.db-nachtrag-knoepfe { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.db-nachtrag-ja { background: #D4C6A6; color: #2C2C2C; border: none; border-radius: 999px; min-height: 48px; padding: 10px 20px; font-size: 15px; font-weight: 600; cursor: pointer; }
.db-nachtrag-ja:disabled { opacity: .6; }
.db-nachtrag-nein { background: none; border: none; min-height: 44px; padding: 0 8px; font-size: 14px; color: #5f5a52; text-decoration: underline; cursor: pointer; }
`

export const NACHTRAG_KEY = "db_mail_nachtrag"

interface NachtragDaten {
  contactId: string
  token: string
  /** Adresse schon im Formular (Schritt 3) gespeichert: dann nur noch E-Mail anbieten. */
  adresseDa?: boolean
}

export default function EmailNachtrag({ hell = false }: { hell?: boolean }) {
  const [daten, setDaten] = useState<NachtragDaten | null>(null)
  const [email, setEmail] = useState("")
  const [strasse, setStrasse] = useState("")
  const [plz, setPlz] = useState("")
  const [ort, setOrt] = useState("")
  const [status, setStatus] = useState<"offen" | "sende" | "fertig" | "weg">("offen")
  const [fehler, setFehler] = useState("")

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(NACHTRAG_KEY)
      if (raw) setDaten(JSON.parse(raw) as NachtragDaten)
    } catch {}
  }, [])

  const aufraeumen = () => {
    try {
      sessionStorage.removeItem(NACHTRAG_KEY)
    } catch {}
  }

  if (!daten || status === "weg") return null
  const mitAdresse = !daten.adresseDa

  if (status === "fertig") {
    return (
      <div className={`db-nachtrag${hell ? " db-nachtrag-hell" : ""}`} role="status">
        <style>{STIL}</style>
        <p className="db-nachtrag-titel">
          ✓ Danke, ist gespeichert.{email.trim() ? ` Deine Bestätigung kommt an ${email.trim()}.` : ""}
        </p>
      </div>
    )
  }

  const senden = async (e: React.FormEvent) => {
    e.preventDefault()
    const e1 = email.trim()
    if (!e1 && !strasse.trim() && !plz.trim() && !ort.trim()) {
      setFehler("Bitte etwas eintragen oder „Nein, danke“ wählen.")
      return
    }
    if (e1 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e1)) {
      setFehler("Die E-Mail-Adresse stimmt so nicht. Bitte prüfen (z. B. name@web.de).")
      return
    }
    if (plz.trim() && !/^\d{5}$/.test(plz.trim())) {
      setFehler("Die Postleitzahl hat 5 Ziffern. Bitte prüfen.")
      return
    }
    setStatus("sende")
    setFehler("")
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          welle: 3,
          contactId: daten.contactId,
          token: daten.token,
          email: email.trim(),
          strasse: strasse.trim(),
          plz: plz.trim(),
          ort: ort.trim(),
        }),
      })
      const json = (await res.json()) as { ok: boolean; message?: string }
      if (!json.ok) {
        setFehler(json.message || "Hat gerade nicht geklappt. Deine Anfrage ist trotzdem bei uns.")
        setStatus("offen")
        return
      }
      if (email.trim()) zaehle("formular_feld", "email_nachtrag")
      if (strasse.trim() || ort.trim()) zaehle("formular_feld", "adresse_nachtrag")
      aufraeumen()
      setStatus("fertig")
    } catch {
      setFehler("Hat gerade nicht geklappt. Deine Anfrage ist trotzdem bei uns.")
      setStatus("offen")
    }
  }

  return (
    <form className={`db-nachtrag${hell ? " db-nachtrag-hell" : ""}`} onSubmit={senden} noValidate>
      <style>{STIL}</style>
      <p className="db-nachtrag-titel">
        {mitAdresse ? "Möchtest du noch etwas ergänzen?" : "Möchtest du eine Bestätigung per E-Mail?"}
      </p>
      <p className="db-nachtrag-text">Freiwillig. Deine Anfrage ist schon bei Teresa.</p>
      <label className="db-nachtrag-label">
        E-Mail <span>(dann schicken wir dir eine Bestätigung)</span>
        <input
          className="db-nachtrag-input"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="z. B. anna@web.de"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      {mitAdresse && (
        <>
          <label className="db-nachtrag-label">
            Straße und Hausnummer
            <input
              className="db-nachtrag-input"
              type="text"
              autoComplete="street-address"
              placeholder="z. B. Hauptstraße 12"
              value={strasse}
              onChange={(e) => setStrasse(e.target.value)}
            />
          </label>
          <div className="db-nachtrag-zeile">
            <label className="db-nachtrag-label db-nachtrag-plz">
              PLZ
              <input
                className="db-nachtrag-input"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={5}
                placeholder="47802"
                value={plz}
                onChange={(e) => setPlz(e.target.value)}
              />
            </label>
            <label className="db-nachtrag-label">
              Ort
              <input
                className="db-nachtrag-input"
                type="text"
                autoComplete="address-level2"
                placeholder="Krefeld"
                value={ort}
                onChange={(e) => setOrt(e.target.value)}
              />
            </label>
          </div>
        </>
      )}
      {fehler && (
        <p className="db-nachtrag-fehler" role="alert">
          {fehler}
        </p>
      )}
      <div className="db-nachtrag-knoepfe">
        <button type="submit" className="db-nachtrag-ja" disabled={status === "sende"}>
          {status === "sende" ? "Sende…" : "Speichern"}
        </button>
        <button
          type="button"
          className="db-nachtrag-nein"
          onClick={() => {
            aufraeumen()
            setStatus("weg")
          }}
        >
          Nein, danke
        </button>
      </div>
    </form>
  )
}
