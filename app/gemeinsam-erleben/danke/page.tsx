import Link from "next/link"
import SiteFooter from "@/components/SiteFooter"

export default function GemeinsamErlebenDankePage() {
  return (
    <>
      <main className="min-h-screen bg-stone text-white flex items-center justify-center px-4">
        <section className="w-full max-w-2xl bg-black/20 backdrop-blur-sm border border-white/10 rounded-md p-8 md:p-12 text-center">
          <h1 className="font-serif text-3xl md:text-4xl mb-4">
            Danke für deine <span className="text-gold">Empfehlung</span>
          </h1>
          <p className="text-white/80 mb-8">
            Wir haben deine Angaben erhalten und kümmern uns um die weitere Kontaktaufnahme.
          </p>
          <Link
            href="/gemeinsam-erleben"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 hover:bg-gold/85"
          >
            Zurueck zur Aktion
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
