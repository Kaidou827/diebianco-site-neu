import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kundenergebnisse & Bewertungen | DIE BIANCO Krefeld",
  description:
    "Echte Vorher-Nachher-Ergebnisse aus dem Salon DIE BIANCO in Krefeld: Grey Blending, Keratin, Blond, Farbe und Schnitt.",
}

export default function ErgebnisseLayout({ children }: { children: React.ReactNode }) {
  return children
}
