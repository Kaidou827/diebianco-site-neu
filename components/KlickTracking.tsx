"use client"

import { useEffect } from "react"
import { pushDataLayer } from "@/lib/tracking"
import { zaehle } from "@/lib/messung"

/**
 * Globales Klick-Tracking für Telefon- und WhatsApp-Links.
 * Ein delegierter Listener auf document fängt Klicks auf <a href="tel:…"> und
 * wa.me/WhatsApp-Links und pusht dataLayer-Events (tel_click / whatsapp_click).
 * dataLayer-Push ist harmlos ohne Consent – GTM-Tags bleiben consent-gated.
 *
 * Zusätzlich anonyme Zählung (lib/messung.ts, ohne Cookies): Anruf, WhatsApp und
 * Klicks Richtung Anfrage-Formular (Links auf /kontakt bzw. #kontakt-formular
 * sowie Elemente mit data-messung="klick_termin").
 */
export default function KlickTracking() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const ziel = e.target as HTMLElement | null
      if (!ziel || typeof ziel.closest !== "function") return
      if (ziel.closest('[data-messung="klick_termin"]')) {
        zaehle("klick_termin")
        return
      }
      const a = ziel.closest("a")
      if (!a) return
      const href = a.getAttribute("href") || ""
      if (href.startsWith("tel:")) {
        pushDataLayer("tel_click", { link_url: href, link_text: (a.textContent || "").trim().slice(0, 80) })
        zaehle("klick_anruf")
      } else if (/wa\.me|whatsapp/i.test(href)) {
        pushDataLayer("whatsapp_click", { link_url: href, link_text: (a.textContent || "").trim().slice(0, 80) })
        zaehle("klick_whatsapp")
      } else if (/^\/kontakt(?:[?#]|$)|#kontakt-formular$/.test(href)) {
        zaehle("klick_termin")
      }
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  return null
}
