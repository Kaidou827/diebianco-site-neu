"use client"

import { Phone } from "lucide-react"
import { salonTelefon, salonTelefonHref } from "@/lib/site-info"
import { useGeoeffnet } from "./useGeoeffnet"

function zumFormular() {
  document.getElementById("kontakt-formular")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

/**
 * Sticky Bottom-Bar (nur Mobil, Punkt 2e). Dunkle Leiste wie Kopfzeile und Fußbereich,
 * Knopf wie alle Hauptknöpfe (Gold, dunkle Schrift, Seitenschrift).
 * EIN primärer CTA "Termin anfragen" (scrollt sanft zum Formular).
 * Telefon nur als sekundärer Icon-Button — zeitgesteuert (Punkt 4b):
 * geöffnet → tel:-Link (grüner Punkt), geschlossen → ausgeblendet.
 */
export default function KontaktStickyBar() {
  const offen = useGeoeffnet()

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
            href={salonTelefonHref}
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
