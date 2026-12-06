import Link from "next/link"
import Navigation from "@/components/Navigation"
import SiteFooter from "@/components/SiteFooter"
import GoogleBewertung from "@/components/GoogleBewertung"
import VorherNachher from "@/components/landing/VorherNachher"
import KundinnenStimmen from "@/components/landing/KundinnenStimmen"
import ErgebnisVideo from "@/components/landing/ErgebnisVideo"
import { videoGreyBlending, ergebnisseGreyBlending, ergebnisseKeratin, ergebnisseBlond, ergebnisseWeitere } from "@/lib/ergebnisse"

/**
 * /ergebnisse: Vorher/Nachher aus dem Salon, nach Behandlung sortiert.
 * Nur freigegebene Paare aus lib/ergebnisse.ts.
 */
export default function ErgebnissePage() {
  return (
    <div className="bg-stone text-white min-h-screen">
      <Navigation />

      <main className="container mx-auto px-4 md:px-6">
        <section className="pt-10 md:pt-16 pb-10 text-center max-w-2xl mx-auto">
          <h1 className="font-serif text-3xl md:text-5xl tracking-tight leading-tight">Ergebnisse aus dem Salon</h1>
          <p className="mt-3 text-lg text-white/85">
            Vorher und nachher, fotografiert im Salon in Krefeld. Jedes Ergebnis ist auf die Kundin abgestimmt.
          </p>
          <GoogleBewertung className="mt-4" />
        </section>

        <VorherNachher titel="Grey Blending" paare={ergebnisseGreyBlending} alleLink={false} davor={<ErgebnisVideo {...videoGreyBlending} />} />
        <VorherNachher titel="Keratinbehandlung" paare={ergebnisseKeratin} alleLink={false} />
        <VorherNachher titel="Blond" paare={ergebnisseBlond} alleLink={false} />
        <VorherNachher titel="Farbe und Schnitt" paare={ergebnisseWeitere} alleLink={false} />

        <KundinnenStimmen />

        <section className="pb-16 text-center">
          <h2 className="font-serif text-2xl md:text-3xl">Dein Termin bei DIE BIANCO</h2>
          <p className="mt-2 text-white/85">In unter einer Minute anfragen, Teresa meldet sich persönlich.</p>
          <Link
            href="/kontakt#kontakt-formular"
            data-messung="klick_termin"
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-gold px-8 text-base font-semibold text-ink transition-colors hover:bg-gold/85"
          >
            Termin anfragen
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
