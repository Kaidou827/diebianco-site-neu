
import type React from "react"
import type { Metadata } from "next"
import Navigation from "@/components/Navigation"

// Eigener Titel und eigene Beschreibung für den Blog (vorher wie die Startseite).
// Gilt auch für die einzelnen Artikel, solange sie keine eigenen Angaben haben.
export const metadata: Metadata = {
  title: "Blog: Friseur- und Beauty-Wissen | DIE BIANCO Krefeld",
  description:
    "Ratgeber aus dem Salon DIE BIANCO in Krefeld: Balayage, Blond, Brautfrisur, Haarverlängerung und Pflege, erklärt von Teresa Bianco und ihrem Team.",
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[rgba(180,177,170,1)] text-white">
      <Navigation />
      <main className="min-h-screen bg-[rgba(180,177,170,1)] text-white">{children}</main>
    </div>
  )
}
