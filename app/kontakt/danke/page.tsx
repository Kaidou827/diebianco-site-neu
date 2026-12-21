import Link from "next/link"
import SiteFooter from "@/components/SiteFooter"
import LeadErfolgTracking from "@/components/LeadErfolgTracking"
import EmailNachtrag from "@/components/EmailNachtrag"

export default async function KontaktDankePage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string }>
}) {
  const params = await searchParams
  const cleanName = params.name?.trim()
  const headingText = cleanName && cleanName.length > 0 ? `Danke ${cleanName}` : "Danke"

  return (
    <>
      <main className="min-h-screen bg-stone text-white flex items-center justify-center px-4">
        <section className="w-full max-w-2xl bg-black/20 backdrop-blur-sm border border-white/10 rounded-md p-8 md:p-12 text-center">
          <h1 className="font-serif text-3xl md:text-4xl mb-4">
            {headingText} <span className="text-gold">- Anfrage erhalten</span>
          </h1>
          <p className="text-white/80 mb-8">
            Teresa meldet sich in naher Zukunft persönlich bei dir.
          </p>
          {/* Nur wenn ohne E-Mail angefragt wurde: Bestätigung freiwillig nachtragen. */}
          <EmailNachtrag />
          <p className="text-white/80 mb-8">
            Rückfragen? Ruf uns direkt an:{" "}
            <a href="tel:+491743091973" data-anruf-ort="danke" className="text-gold hover:text-white transition-colors">
              +49 174 3091973
            </a>
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-ink bg-gold rounded-full transition-colors duration-300 hover:bg-gold/85"
          >
            Zur Startseite
          </Link>
        </section>
      </main>
      <SiteFooter />
      <LeadErfolgTracking />
    </>
  )
}
