import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

export type VorherNachherPaar = { vorher: string; nachher: string; alt?: string }

/**
 * „Ergebnisse aus dem Salon“: eine gemeinsame Darstellung für alle Zielseiten.
 * Helle Karte (surface), gleiche Rundung und gleicher Schatten wie das Formular.
 */
export function VorherNachherRaster({ paare, className = "" }: { paare: VorherNachherPaar[]; className?: string }) {
  const einzeln = paare.length === 1
  return (
      <div className={`grid grid-cols-1 gap-6 ${einzeln ? "mx-auto max-w-2xl" : "md:grid-cols-2"} ${className}`}>
        {paare.map((paar) => (
          <figure
            key={paar.vorher}
            className="rounded-card bg-surface p-3 shadow-card md:[&:last-child:nth-child(odd):not(:only-child)]:col-span-2 md:[&:last-child:nth-child(odd):not(:only-child)]:mx-auto md:[&:last-child:nth-child(odd):not(:only-child)]:w-[calc(50%-0.75rem)]"
          >
            <div className="grid grid-cols-2 gap-3">
              {(["vorher", "nachher"] as const).map((art) => (
                <div key={art}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-control">
                    <Image
                      src={paar[art]}
                      alt={`${paar.alt ?? "Ergebnis"} ${art === "vorher" ? "vorher" : "nachher"}`}
                      fill
                      className="object-cover"
                      sizes="(min-width: 768px) 25vw, 50vw"
                    />
                  </div>
                  <figcaption className="mt-2 text-center text-sm text-taupe">
                    {art === "vorher" ? "Vorher" : "Nachher"}
                  </figcaption>
                </div>
              ))}
            </div>
          </figure>
        ))}
      </div>
  )
}

export default function VorherNachher({
  titel = "Ergebnisse aus dem Salon",
  text,
  paare,
  davor,
  alleLink = true,
}: {
  titel?: string
  text?: string
  paare: VorherNachherPaar[]
  /** optional vor dem Raster, z. B. ein Ergebnis-Video */
  davor?: ReactNode
  /** Link „Alle Ergebnisse ansehen“ unter dem Raster (aus auf /ergebnisse selbst) */
  alleLink?: boolean
}) {
  return (
    <section className={`pb-14 mx-auto ${paare.length === 1 ? "max-w-3xl" : "max-w-5xl"}`}>
      <h2 className="font-serif text-2xl md:text-3xl text-center">{titel}</h2>
      {text && <p className="mt-2 text-center text-white/85">{text}</p>}
      {davor && <div className="mt-6">{davor}</div>}
      <VorherNachherRaster paare={paare} className="mt-6" />
      {alleLink && (
        <p className="mt-6 text-center">
          <Link href="/ergebnisse" className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white">
            Alle Ergebnisse ansehen
          </Link>
        </p>
      )}
    </section>
  )
}
