import type React from "react"
import type { Metadata } from "next"
import { salonAdresse, salonTelefonHref } from "@/lib/site-info"

const SEITE = "https://www.diebianco.de/friseur-krefeld"
const TITEL = "Friseur in Krefeld für Damen | DIE BIANCO"
const BESCHREIBUNG =
  "Friseur in Krefeld-Egelsberg für Damen: Schnitt, Farbe, Balayage und Grey Blending bei Teresa Bianco. 4,7 Sterne bei Google. Termin in einer Minute anfragen."

export const metadata: Metadata = {
  title: TITEL,
  description: BESCHREIBUNG,
  alternates: { canonical: SEITE },
  robots: { index: true, follow: true },
  openGraph: { title: TITEL, description: BESCHREIBUNG, url: SEITE, type: "website", locale: "de_DE" },
}

// Ohne aggregateRating: Google wertet selbst vergebene Sterne für lokale Betriebe nicht aus.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HairSalon",
  name: "DIE BIANCO",
  url: SEITE,
  telephone: salonTelefonHref.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: salonAdresse.strasse,
    postalCode: "47802",
    addressLocality: "Krefeld",
    addressCountry: "DE",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "08:00",
      closes: "17:00",
    },
  ],
  areaServed: ["Krefeld", "Kempen", "Meerbusch", "Moers"],
}

export default function FriseurKrefeldLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  )
}
