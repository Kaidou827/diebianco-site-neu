"use client"

import { useEffect, useState } from "react"
import { Phone } from "lucide-react"
import { salonTelefon, salonTelefonHref } from "@/lib/site-info"
import { useGeoeffnet } from "./useGeoeffnet"

function zumFormular() {
  document.getElementById("kontakt-formular")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

/**
 * Meldet, ob gerade der Kontakt- oder Adress-Schritt des Formulars auf dem Bildschirm ist.
 * Dann wäre die Leiste nur im Weg: Ihr Knopf sieht aus wie „Absenden", springt
 * aber bloß an den Anfang des Formulars. Das Formular trägt seinen Schritt in
 * `data-db-phase` (components/AnfrageFormular.tsx).
 */
function useKontaktSchrittSichtbar(): boolean {
  const [aktiv, setAktiv] = useState(false)

  useEffect(() => {
    const bereich = document.getElementById("kontakt-formular")
    if (!bereich || typeof IntersectionObserver === "undefined") return

    let imBild = false
    const pruefe = () => {
      const phase = bereich.querySelector("[data-db-phase]")?.getAttribute("data-db-phase")
      setAktiv(imBild && (phase === "kontakt" || phase === "adresse"))
    }
    const io = new IntersectionObserver((eintraege) => {
      imBild = Boolean(eintraege[0]?.isIntersecting)
      pruefe()
    })
    io.observe(bereich)
    const mo = new MutationObserver(pruefe)
    mo.observe(bereich, { attributes: true, attributeFilter: ["data-db-phase"], subtree: true })
    pruefe()
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return aktiv
}

/**
 * Sticky Bottom-Bar (nur Mobil, Punkt 2e). Dunkle Leiste wie Kopfzeile und Fußbereich,
 * Knopf wie alle Hauptknöpfe (Gold, dunkle Schrift, Seitenschrift).
 * EIN primärer CTA "Termin anfragen" (scrollt sanft zum Formular).
 * Telefon nur als sekundärer Icon-Button — zeitgesteuert (Punkt 4b):
 * geöffnet → tel:-Link (grüner Punkt), geschlossen → ausgeblendet.
 * Solange die Besucherin ihre Kontaktdaten einträgt, ist die Leiste ausgeblendet.
 */
export default function KontaktStickyBar() {
  const offen = useGeoeffnet()
  const imKontaktSchritt = useKontaktSchrittSichtbar()

  if (imKontaktSchritt) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] border-t border-white/10 bg-ink px-4 py-3 md:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <button
          type="button"
          onClick={zumFormular}
          data-messung="klick_termin"
          className="flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-gold px-5 text-base font-semibold text-ink transition-colors hover:bg-gold/85"
        >
          Termin anfragen
        </button>

        {offen && (
          <a
            href={salonTelefonHref} data-anruf-ort="leiste"
            aria-label={`Jetzt anrufen: ${salonTelefon}`}
            className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-gold/50 text-gold"
          >
            <Phone className="h-5 w-5" />
            <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-ink bg-green-600" />
          </a>
        )}
      </div>
    </div>
  )
}
