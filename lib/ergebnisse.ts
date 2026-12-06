import type { VorherNachherPaar } from "@/components/landing/VorherNachher"

/**
 * Freigegebene Vorher/Nachher-Paare (4:5, ohne Gesicht), freigegeben von Scharam am 05./06.12.2026.
 * Nummern (K18 …) sind die Kundinnen-Nummern aus der Material-Sichtung.
 * Nicht verwenden: K23 (unklar, ob dieselbe Kundin) und die Kundin vom 22.10.
 */
const paar = (k: string, alt: string): VorherNachherPaar => ({
  vorher: `/ergebnisse/k${k}-vorher.jpg`,
  nachher: `/ergebnisse/k${k}-nachher.jpg`,
  alt,
})

export const ergebnisseGreyBlending: VorherNachherPaar[] = [
  paar("18", "Grey Blending"),
  paar("22", "Grey Blending"),
  paar("26", "Grey Blending"),
  paar("19", "Grey Blending"),
]

// K06: Keratin mit Farbe, K13: Keratin mit Farbe und Schnitt (freigegeben 06.12.2026)
export const ergebnisseKeratin: VorherNachherPaar[] = [
  paar("07", "Keratinbehandlung"),
  paar("06", "Keratinbehandlung mit Farbe"),
  paar("13", "Keratinbehandlung mit Farbe und Schnitt"),
]

export const ergebnisseBlond: VorherNachherPaar[] = [paar("20", "Blond"), paar("27", "Blond"), paar("01", "Blond")]

export const ergebnisseWeitere: VorherNachherPaar[] = [
  paar("14", "Farbe und Schnitt"),
  paar("12", "Farbe und Schnitt"),
  paar("11", "Farbe und Schnitt"),
]

// K19 als Video (Schnitt B, 8,5 s, stumm), freigegeben 06.12.2026
export const videoGreyBlending = {
  src: "/ergebnisse/k19-grey-blending.mp4",
  poster: "/ergebnisse/k19-grey-blending.jpg",
  titel: "Grey Blending: vorher und nachher",
}
