import Image from "next/image"

export type VorherNachherPaar = { vorher: string; nachher: string; alt?: string }

/**
 * „Ergebnisse aus dem Salon“: eine gemeinsame Darstellung für alle Zielseiten.
 * Helle Karte (surface), gleiche Rundung und gleicher Schatten wie das Formular.
 */
export default function VorherNachher({
  titel = "Ergebnisse aus dem Salon",
  text,
  paare,
}: {
  titel?: string
  text?: string
  paare: VorherNachherPaar[]
}) {
  const einzeln = paare.length === 1
  return (
    <section className={`pb-14 mx-auto ${einzeln ? "max-w-3xl" : "max-w-5xl"}`}>
      <h2 className="font-serif text-2xl md:text-3xl text-center">{titel}</h2>
      {text && <p className="mt-2 text-center text-white/85">{text}</p>}
      <div className={`mt-6 grid grid-cols-1 gap-6 ${einzeln ? "" : "md:grid-cols-2"}`}>
        {paare.map((paar) => (
          <figure key={paar.vorher} className="rounded-card bg-surface p-3 shadow-card">
            <div className="grid grid-cols-2 gap-3">
              {(["vorher", "nachher"] as const).map((art) => (
                <div key={art}>
                  <div className={`relative overflow-hidden rounded-control ${einzeln ? "h-64 md:h-80" : "h-56 md:h-64"}`}>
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
    </section>
  )
}
