"use client"

/**
 * components/EmailNachtrag.tsx
 * ─────────────────────────────────────────────────────────────────────────
 * Nach dem Absenden ohne E-Mail: „Möchtest du eine Bestätigung per E-Mail?"
 * Die Anfrage ist dann schon bei Teresa; die E-Mail ist nur ein Zusatz.
 *
 * Die Daten (Kontakt-ID, Handynummer zur Prüfung auf dem Server) legt das
 * Formular kurz in sessionStorage ab (Schlüssel NACHTRAG_KEY). Nach dem
 * Eintragen oder „Nein, danke" wird der Schlüssel gelöscht. Ohne Schlüssel
 * zeigt die Komponente nichts.
 *
 * Zählung (anonym): formular_feld/email_nachtrag, wenn die Mail gespeichert ist.
 * ─────────────────────────────────────────────────────────────────────────
 */

import type React from "react"
import { useEffect, useState } from "react"
import { zaehle } from "@/lib/messung"

const STIL = `.db-nachtrag { display: flex; flex-direction: column; gap: 10px; text-align: left; background: #F5F1E8; color: #2C2C2C; border: 1px solid #D4C6A6; border-radius: 14px; padding: 18px; margin: 0 0 24px; font-family: var(--db-font, Georgia, serif); }
.db-nachtrag-titel { font-size: 17px; font-weight: 600; margin: 0; }
.db-nachtrag-text { font-size: 14px; margin: 0; color: #5f5a52; }
.db-nachtrag-input { width: 100%; min-height: 48px; font-size: 16px; padding: 10px 14px; border: 1px solid #D4C6A6; border-radius: 10px; background: #fff; color: #2C2C2C; }
.db-nachtrag-fehler { font-size: 14px; color: #9b2c2c; margin: 0; }
.db-nachtrag-knoepfe { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.db-nachtrag-ja { background: #D4C6A6; color: #2C2C2C; border: none; border-radius: 999px; min-height: 48px; padding: 10px 20px; font-size: 15px; font-weight: 600; cursor: pointer; }
.db-nachtrag-ja:disabled { opacity: .6; }
.db-nachtrag-nein { background: none; border: none; min-height: 44px; padding: 0 8px; font-size: 14px; color: #5f5a52; text-decoration: underline; cursor: pointer; }
`

export const NACHTRAG_KEY = "db_mail_nachtrag"

interface NachtragDaten {
  contactId: string
  phone: string
}

export default function EmailNachtrag({ hell = false }: { hell?: boolean }) {
  const [daten, setDaten] = useState<NachtragDaten | null>(null)
  const [email, setEmail] = useState("")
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

  if (status === "fertig") {
    return (
      <div className={`db-nachtrag${hell ? " db-nachtrag-hell" : ""}`} role="status">
        <style>{STIL}</style>
        <p className="db-nachtrag-titel">✓ Bestätigung ist unterwegs an {email.trim()}</p>
      </div>
    )
  }

  const senden = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setFehler("Die E-Mail-Adresse stimmt so nicht. Bitte prüfen (z. B. name@web.de).")
      return
    }
    setStatus("sende")
    setFehler("")
    try {
      const res = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ welle: 3, contactId: daten.contactId, phone: daten.phone, email: email.trim() }),
      })
      const json = (await res.json()) as { ok: boolean; message?: string }
      if (!json.ok) {
        setFehler(json.message || "Hat gerade nicht geklappt. Deine Anfrage ist trotzdem bei uns.")
        setStatus("offen")
        return
      }
      zaehle("formular_feld", "email_nachtrag")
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
      <p className="db-nachtrag-titel">Möchtest du eine Bestätigung per E-Mail?</p>
      <p className="db-nachtrag-text">Freiwillig. Deine Anfrage ist schon bei Teresa.</p>
      <input
        className="db-nachtrag-input"
        type="email"
        inputMode="email"
        autoComplete="email"
        aria-label="E-Mail-Adresse"
        placeholder="deine@email.de"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {fehler && (
        <p className="db-nachtrag-fehler" role="alert">
          {fehler}
        </p>
      )}
      <div className="db-nachtrag-knoepfe">
        <button type="submit" className="db-nachtrag-ja" disabled={status === "sende"}>
          {status === "sende" ? "Sende…" : "Bestätigung schicken"}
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
