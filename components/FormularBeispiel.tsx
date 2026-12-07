"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import type { VorherNachherPaar } from "@/components/landing/VorherNachher"
import { ergebnisseGreyBlending, ergebnisseKeratin, ergebnisseBlond, ergebnisseWeitere } from "@/lib/ergebnisse"

/** Welche freigegebenen Paare zu welcher Behandlung im Formular passen. Ohne Eintrag: kein Beispiel. */
const PAARE_JE_BEHANDLUNG: Record<string, VorherNachherPaar[]> = {
  "Grey Blending": ergebnisseGreyBlending,
  Keratin: ergebnisseKeratin,
  "Strähnen / Blondierung": ergebnisseBlond,
  Balayage: ergebnisseBlond,
  "Farbe / Ansatz": ergebnisseWeitere,
  "Schnitt & Styling": ergebnisseWeitere,
  Beratungsgespräch: [...ergebnisseGreyBlending, ...ergebnisseKeratin, ...ergebnisseBlond, ...ergebnisseWeitere],
  "Weiß ich noch nicht": [...ergebnisseGreyBlending, ...ergebnisseKeratin, ...ergebnisseBlond, ...ergebnisseWeitere],
}

/**
 * Kleines Vorher/Nachher-Beispiel im Kontakt-Schritt, passend zur gewählten Behandlung.
 * Bei jeder Wahl ein anderes Paar (zufällig, nicht zweimal hintereinander dasselbe).
 * Steht UNTER dem Absenden-Knopf, damit der Knopf auf dem Handy nicht nach unten rutscht.
 * Zufall erst im Browser (useEffect), damit Server und Browser dasselbe HTML liefern.
 */
export default function FormularBeispiel({ behandlung }: { behandlung: string }) {
  const [paar, setPaar] = useState<VorherNachherPaar | null>(null)
  const zuletzt = useRef<string | null>(null)

  useEffect(() => {
    const pool = PAARE_JE_BEHANDLUNG[behandlung] ?? []
    if (pool.length === 0) {
      setPaar(null)
      return
    }
    const auswahl = pool.length > 1 ? pool.filter((p) => p.vorher !== zuletzt.current) : pool
    const neu = auswahl[Math.floor(Math.random() * auswahl.length)]
    zuletzt.current = neu.vorher
    setPaar(neu)
  }, [behandlung])

  if (!paar) return null

  return (
    <figure className="db-beispiel">
      <div className="db-beispiel-bilder">
        {(["vorher", "nachher"] as const).map((art) => (
          <div key={art} className="db-beispiel-bild">
            <Image src={paar[art]} alt={`${paar.alt ?? "Ergebnis"} ${art}`} fill sizes="160px" style={{ objectFit: "cover" }} />
            <span className="db-beispiel-marke">{art === "vorher" ? "Vorher" : "Nachher"}</span>
          </div>
        ))}
      </div>
      <figcaption className="db-beispiel-text">So sah es bei einer Kundin aus: {paar.alt ?? "Ergebnis"} im Salon.</figcaption>
    </figure>
  )
}
