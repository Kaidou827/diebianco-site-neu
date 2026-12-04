import type React from "react"
import type { Metadata } from "next"

const SEITE = "https://www.diebianco.de/kontakt"
const TITEL = "Termin anfragen | DIE BIANCO Friseur Krefeld"
const BESCHREIBUNG =
  "Termin bei DIE BIANCO in Krefeld-Egelsberg anfragen: Behandlung wählen, Kontakt hinterlassen, Teresa Bianco meldet sich persönlich. Mo–Sa 8–17 Uhr, nur mit Termin."

// Eigener Titel und eigene Beschreibung (vorher erbte die Seite beides von der Startseite).
export const metadata: Metadata = {
  title: TITEL,
  description: BESCHREIBUNG,
  alternates: { canonical: SEITE },
  openGraph: { title: TITEL, description: BESCHREIBUNG, url: SEITE, type: "website", locale: "de_DE" },
}

export default function KontaktLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
