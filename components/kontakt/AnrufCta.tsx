"use client"

import { Phone } from "lucide-react"
import { salonTelefon, salonTelefonHref } from "@/lib/site-info"
import { useGeoeffnet } from "./useGeoeffnet"

function zumFormular() {
  document.getElementById("kontakt-formular")?.scrollIntoView({ behavior: "smooth", block: "start" })
}

/**
 * Dezenter Anruf-Hinweis UNTER dem Formular (Punkt 4a/4b).
 * Innerhalb der Öffnungszeiten: grüner Punkt + "Jetzt erreichbar" + tel:-Link.
 * Außerhalb: kein prominenter tel:-Link, Verweis aufs Formular.
 */
export default function AnrufCta() {
  const offen = useGeoeffnet()

  // Vor Mount neutral (kein Status), um Hydration-Sprünge zu vermeiden.
  if (offen === null) {
    return (
      <a
        href={salonTelefonHref} data-anruf-ort="hinweis"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm text-taupe hover:text-ink transition-colors"
      >
        <Phone className="h-4 w-4 text-ink" />
        Lieber anrufen? {salonTelefon}
      </a>
    )
  }

  if (offen) {
    return (
      <a
        href={salonTelefonHref} data-anruf-ort="hinweis"
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink hover:text-black transition-colors"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-600" />
        </span>
        <Phone className="h-4 w-4 text-ink" />
        Jetzt erreichbar – anrufen: {salonTelefon}
      </a>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-taupe">
      <span className="inline-flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#b0a892]" />
        Gerade geschlossen – wir rufen dich zurück.
      </span>
      <button
        type="button"
        onClick={zumFormular}
        className="min-h-[44px] font-medium text-ink underline underline-offset-2 hover:text-ink/70"
      >
        Zum Formular
      </button>
    </div>
  )
}
