import { BewertungsSterne } from "@/components/GoogleBewertung"
import GoogleLogo from "@/components/landing/GoogleLogo"
import { googleBewertung } from "@/lib/site-info"

export type Stimme = { name: string; text: string }

// Auszüge aus Google-Bewertungen des Salons.
export const kundinnenStimmen: Stimme[] = [
  {
    name: "Katja E.",
    text: "Absolute Spitzenklasse – ein Salon, den ich von Herzen weiterempfehle. Ich habe ohne Zweifel den schönsten Haarschnitt meines Lebens erhalten.",
  },
  {
    name: "N. Hales",
    text: "Wer einmal dort war, wird nie wieder zu einem anderen Salon gehen. Absolute Profis, das ganze Team.",
  },
  {
    name: "Sophia K.",
    text: "Meinen Friseur des Vertrauens hab ich gefunden! Man fühlt sich super wohl und verbringt dort gerne seine Zeit.",
  },
]

/**
 * „Das sagen Kundinnen“: Bewertungsboxen mit Google-Herkunft.
 * Oben in jeder Box das Google-„G“ neben den Sternen, unter den Boxen der
 * Google-Schriftzug mit Gesamtbewertung (Zahl aus lib/site-info).
 */
export default function KundinnenStimmen({
  titel = "Das sagen Kundinnen",
  stimmen = kundinnenStimmen,
}: {
  titel?: string
  stimmen?: Stimme[]
}) {
  return (
    <section className="pb-14 max-w-5xl mx-auto">
      <h2 className="font-serif text-2xl md:text-3xl text-center">{titel}</h2>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {stimmen.map((s) => (
          <figure key={s.name} className="flex flex-col rounded-card bg-surface p-5 text-ink shadow-card">
            <div className="flex items-center justify-between">
              <BewertungsSterne wert={5} />
              <GoogleLogo />
            </div>
            <blockquote className="mt-3 flex-1 text-[0.95rem] leading-relaxed">„{s.text}“</blockquote>
            <figcaption className="mt-3 text-sm text-taupe">{s.name}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-white/90">
        <span>
          {googleBewertung.wertText} von 5 Sternen bei {googleBewertung.anzahl} Bewertungen auf
        </span>
        <span className="inline-flex items-center rounded-full bg-surface px-2.5 py-1">
          <GoogleLogo wortmarke className="h-4" />
        </span>
      </p>
    </section>
  )
}
