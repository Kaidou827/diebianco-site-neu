"use client"

import Link from "next/link"
import { Phone } from "lucide-react"
import { usePathname } from "next/navigation"

export default function GlobalFloatingCtas() {
  const pathname = usePathname()
  // Landingpages mit eigener Sticky-Bar (KontaktStickyBar) → globale hier ausblenden.
  const eigeneCtaSeiten = [
    "/kontakt",
    "/friseur-krefeld",
    "/grey-blending-krefeld",
    "/grey-blending-beratung",
    "/balayage-krefeld",
    "/dienstleistungen/blond-spezialisten",
  ]
  // Auf den Jobs-Seiten stört der Salon-CTA – die haben ihre eigene „Jetzt bewerben"-Bar.
  // Auf der Danke-Seite verdeckte die Leiste den Knopf „Speichern“ der freiwilligen Angaben.
  if (eigeneCtaSeiten.includes(pathname) || pathname.startsWith("/jobs") || pathname === "/kontakt/danke") return null

  return (
    <div className="fixed inset-x-0 bottom-4 z-[70] pointer-events-none px-4">
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-3">
        <a
          href="tel:+491743091973"
          aria-label="Jetzt anrufen: +49 174 3091973"
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-ink px-4 py-3 text-sm font-semibold text-white shadow-card transition-colors hover:bg-ink/90"
        >
          <Phone className="h-4 w-4 text-gold" />
          <span className="hidden sm:inline">Jetzt anrufen: +49 174 3091973</span>
          <span className="sm:hidden">Jetzt anrufen</span>
        </a>

        <Link
          href="/kontakt#kontakt-formular"
          aria-label="Termin anfragen"
          className="pointer-events-auto inline-flex items-center rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink shadow-card transition-colors hover:bg-gold/85"
        >
          Termin anfragen
        </Link>
      </div>
    </div>
  )
}
