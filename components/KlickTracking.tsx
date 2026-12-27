"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { pushDataLayer } from "@/lib/tracking"
import { zaehle } from "@/lib/messung"
import { anrufOrt } from "@/lib/anruf-ort"

/**
 * Globales Klick-Tracking für Telefon- und WhatsApp-Links.
 * Ein delegierter Listener auf document fängt Klicks auf <a href="tel:…"> und
 * wa.me/WhatsApp-Links und pusht dataLayer-Events (tel_click / whatsapp_click).
 * dataLayer-Push ist harmlos ohne Consent – GTM-Tags bleiben consent-gated.
 *
 * Zusätzlich anonyme Zählung (lib/messung.ts, ohne Cookies): Anruf, WhatsApp und
 * Klicks Richtung Anfrage-Formular (Links auf /kontakt bzw. #kontakt-formular
 * sowie Elemente mit data-messung="klick_termin").
 *
 * „Wahrgenommen": Jeder Anruf-Knopf zählt einmal je Seitenaufruf und Ort als
 * „anruf_gesehen", wenn er mindestens 1 Sekunde zu mindestens 60 % im Bild war.
 * Knöpfe, die später erscheinen (Leiste, Hinweis-Fenster), findet ein
 * MutationObserver.
 */
const SICHTBAR_MS = 1000
export default function KlickTracking() {
  // Je Seite neu zählen (auch bei Wechsel ohne Neuladen).
  const pfad = usePathname()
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
        zaehle("klick_anruf", anrufOrt(a))
      } else if (/wa\.me|whatsapp/i.test(href)) {
        pushDataLayer("whatsapp_click", { link_url: href, link_text: (a.textContent || "").trim().slice(0, 80) })
        zaehle("klick_whatsapp", anrufOrt(a))
      } else if (/^\/kontakt(?:[?#]|$)|#kontakt-formular$/.test(href)) {
        zaehle("klick_termin")
      }
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const gezaehlt = new Set<string>()
    const beobachtet = new WeakSet<Element>()
    const uhren = new Map<Element, number>()
    const io = new IntersectionObserver(
      (eintraege) => {
        for (const e of eintraege) {
          const el = e.target
          if (e.isIntersecting) {
            if (uhren.has(el)) continue
            uhren.set(
              el,
              window.setTimeout(() => {
                uhren.delete(el)
                const ort = anrufOrt(el)
                if (gezaehlt.has(ort)) return
                gezaehlt.add(ort)
                zaehle("anruf_gesehen", ort)
              }, SICHTBAR_MS),
            )
          } else {
            const t = uhren.get(el)
            if (t) window.clearTimeout(t)
            uhren.delete(el)
          }
        }
      },
      { threshold: 0.6 },
    )
    const sucheKnoepfe = () => {
      document.querySelectorAll('a[href^="tel:"]').forEach((el) => {
        if (beobachtet.has(el)) return
        beobachtet.add(el)
        io.observe(el)
      })
    }
    sucheKnoepfe()
    const mo = new MutationObserver(sucheKnoepfe)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      io.disconnect()
      uhren.forEach((t) => window.clearTimeout(t))
    }
  }, [pfad])

  return null
}
