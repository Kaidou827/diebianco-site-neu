"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { zaehle } from "@/lib/messung"

/**
 * Anonyme Zählung von Seitenaufrufen und Scrolltiefe (lib/messung.ts) – ohne
 * Cookies und ohne Kennung, deshalb unabhängig von der Cookie-Auswahl.
 * Je Seitenaufruf höchstens ein „seitenaufruf", ein „scroll_50" und ein „scroll_90".
 */
export default function Messung() {
  const pfad = usePathname()

  useEffect(() => {
    zaehle("seitenaufruf")

    const gemeldet = { halb: false, fast: false }
    let geplant = false
    function pruefen() {
      geplant = false
      const hoehe = document.documentElement.scrollHeight - window.innerHeight
      // Seiten, die kaum länger als der Bildschirm sind, sagen über Scrollen nichts aus.
      if (hoehe < 200) return
      const anteil = window.scrollY / hoehe
      if (!gemeldet.halb && anteil >= 0.5) {
        gemeldet.halb = true
        zaehle("scroll_50")
      }
      if (!gemeldet.fast && anteil >= 0.9) {
        gemeldet.fast = true
        zaehle("scroll_90")
        window.removeEventListener("scroll", onScroll)
      }
    }
    function onScroll() {
      if (geplant) return
      geplant = true
      requestAnimationFrame(pruefen)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [pfad])

  return null
}
