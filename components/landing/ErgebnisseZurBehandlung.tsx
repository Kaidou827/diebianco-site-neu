"use client"

import { useEffect, useState } from "react"
import VorherNachher from "@/components/landing/VorherNachher"
import ErgebnisVideo from "@/components/landing/ErgebnisVideo"
import {
  BEHANDLUNG_EREIGNIS,
  PAARE_JE_BEHANDLUNG,
  UEBERSCHRIFT_JE_BEHANDLUNG,
  ergebnisseGemischt,
  videoGreyBlending,
} from "@/lib/ergebnisse"

/**
 * „Ergebnisse aus dem Salon“ unter dem Formular, passend zur gewählten Behandlung.
 * Vor der Wahl (und bei Beratung / „Weiß ich noch nicht“): je Behandlung ein Paar.
 * Nach der Wahl: nur die Paare dieser Behandlung, bei Grey Blending mit dem K19-Video.
 * Das Formular meldet die Wahl per Ereignis (BEHANDLUNG_EREIGNIS), siehe AnfrageFormular.
 */
export default function ErgebnisseZurBehandlung() {
  const [behandlung, setBehandlung] = useState("")

  useEffect(() => {
    const bisher = (window as unknown as { __dbBehandlung?: string }).__dbBehandlung
    if (bisher) setBehandlung(bisher)
    const hoere = (e: Event) => setBehandlung((e as CustomEvent<string>).detail || "")
    window.addEventListener(BEHANDLUNG_EREIGNIS, hoere)
    return () => window.removeEventListener(BEHANDLUNG_EREIGNIS, hoere)
  }, [])

  const name = UEBERSCHRIFT_JE_BEHANDLUNG[behandlung]
  const paare = (name && PAARE_JE_BEHANDLUNG[behandlung]) || ergebnisseGemischt
  const titel = name ? `${name}: Ergebnisse aus dem Salon` : "Ergebnisse aus dem Salon"

  return (
    <div aria-live="polite">
      <VorherNachher
        titel={titel}
        paare={paare}
        davor={behandlung === "Grey Blending" ? <ErgebnisVideo {...videoGreyBlending} /> : undefined}
      />
    </div>
  )
}
