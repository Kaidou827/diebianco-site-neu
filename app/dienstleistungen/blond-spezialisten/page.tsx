"use client"

import Image from "next/image"
import Link from "next/link"
import Navigation from "@/components/Navigation"
import SiteFooter from "@/components/SiteFooter"
import AnfrageFormular from "@/components/AnfrageFormular"
import AnrufCta from "@/components/kontakt/AnrufCta"
import GoogleBewertung from "@/components/GoogleBewertung"
import KontaktStickyBar from "@/components/kontakt/KontaktStickyBar"

export default function BlondSpezialistenPage() {
  return (
    <div className="bg-[#b4b1aa] text-white pb-24 md:pb-0">
      {/* Standardized Navigation Component */}
      <Navigation />

      {/* Hero: Ort in der Überschrift, Bewertung und Formular im ersten Bildschirm.
          Das Formular ist zweistufig wie auf /kontakt, „Strähnen / Blondierung" ist vorgemerkt. */}
      <section className="pt-10 md:pt-16 pb-14 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black/5 to-transparent opacity-50"></div>
        <div className="absolute left-0 right-0 top-0 h-px bg-white/10"></div>

        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="font-serif text-3xl md:text-5xl tracking-tight leading-tight">
              Blond-Spezialistin <span className="text-[#D4C6A6]">in Krefeld</span>
            </h1>
            <p className="mt-3 text-lg text-white/85">
              Von kühlem Platin bis warmem Honig. Unverbindlich anfragen, Teresa berät dich persönlich.
            </p>
            <GoogleBewertung className="mt-4" />
          </div>

          <div
            id="kontakt-formular"
            className="scroll-mt-24 mx-auto mt-6 max-w-2xl rounded-2xl bg-[#F5F1E8] p-5 md:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] ring-1 ring-black/5"
          >
            <AnfrageFormular
              variante="standard"
              theme="hell"
              chrome={false}
              vorauswahlBehandlung="Strähnen / Blondierung"
              vorauswahlModus="markiert"
              kopf="schlank"
              dankeUrl="/kontakt/danke"
            />
            <div className="mt-5 border-t border-black/10 pt-4">
              <AnrufCta />
            </div>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => {
                document.getElementById("mehr-erfahren")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="inline-flex justify-center items-center px-6 py-3 bg-transparent text-white font-medium border border-white/20 rounded-full hover:bg-white/10 hover:scale-[1.02] transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-white/30 focus:ring-offset-2 group relative overflow-hidden"
            >
              <div className="shine-effect bg-gradient-to-br from-transparent via-white/10 to-transparent"></div>
              <div className="shine-effect-move"></div>
              <span className="relative z-10">Mehr über unser Blond erfahren</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section id="mehr-erfahren" className="py-16 md:py-24 bg-[#b4b1aa]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl text-white mb-8 text-center">
              Für ein Blond, das <span className="text-[#D4C6A6]">begeistert</span>
            </h2>
            <p className="text-white/80 text-lg mb-6 text-center">
              Bei DIE BIANCO verstehen wir die Kunst des perfekten Blonds. Jede Nuance wird individuell auf deinen Typ
              abgestimmt – für ein Ergebnis, das natürlich strahlt und lange hält.
            </p>
            <p className="text-white/70 text-base md:text-lg mb-12 text-center leading-relaxed">
              Blond mit Charakter, ohne Kompromisse: Wir sind Experten für alle Blondnuancen. Mit viel
              Fingerspitzengefühl und Expertise schaffen wir deinen perfekten Blondton – typgerecht, strahlend, mit
              Wow-Effekt.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="relative h-[500px] rounded-lg overflow-hidden">
              <Image src="/Blondierung.jpg" alt="Professionelle Blondierung" fill className="object-cover" />
              <div className="absolute inset-0"></div>
            </div>

            <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 border border-white/20">
              <h3 className="font-serif text-2xl text-white mb-6">Unsere Blond-Expertise</h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex-shrink-0 rounded-full bg-[#D4C6A6]/20 flex items-center justify-center text-[#D4C6A6]">
                    1
                  </div>
                  <div>
                    <h4 className="text-white text-lg mb-2">Individuelle Beratung</h4>
                    <p className="text-white/70">
                      Wir analysieren deinen Hautton und Stil, um die perfekte Blondnuance zu finden – von eisigem
                      Platin bis zu warmem Karamell.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex-shrink-0 rounded-full bg-[#D4C6A6]/20 flex items-center justify-center text-[#D4C6A6]">
                    2
                  </div>
                  <div>
                    <h4 className="text-white text-lg mb-2">Schonende Technik</h4>
                    <p className="text-white/70">
                      Mit modernsten Techniken und hochwertigen Produkten erreichen wir dein Traumblond, während wir die
                      Haargesundheit bewahren.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 flex-shrink-0 rounded-full bg-[#D4C6A6]/20 flex items-center justify-center text-[#D4C6A6]">
                    3
                  </div>
                  <div>
                    <h4 className="text-white text-lg mb-2">Langanhaltender Glanz</h4>
                    <p className="text-white/70">
                      Durch spezielle Pflegebehandlungen und individuelle Tipps bleibt dein Blond lange strahlend und
                      gesund.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 md:py-24 bg-[#a09a93]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl text-white mb-6">
              Die Vorteile unserer Blond-Spezialisierung
            </h2>
            <p className="text-white/80 text-lg">
              Als Blond-Experten bieten wir dir mehr als nur eine Haarfarbe – wir kreieren deinen persönlichen
              Signature-Look.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 border border-white/20">
              <h3 className="text-xl text-[#D4C6A6] mb-4">Perfekte Nuancierung</h3>
              <p className="text-white/80">
                Von kühlem Aschblond bis zu warmem Goldblond – wir finden die Nuance, die perfekt zu deinem Teint und
                Stil passt.
              </p>
            </div>

            <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 border border-white/20">
              <h3 className="text-xl text-[#D4C6A6] mb-4">Gesundes Haar</h3>
              <p className="text-white/80">
                Durch schonende Techniken und hochwertige Produkte bleibt dein Haar trotz Blondierung gesund und
                glänzend.
              </p>
            </div>

            <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 border border-white/20">
              <h3 className="text-xl text-[#D4C6A6] mb-4">Natürliche Ergebnisse</h3>
              <p className="text-white/80">
                Mit verschiedenen Techniken wie Balayage oder Foiling kreieren wir natürlich wirkende, mehrdimensionale
                Blondtöne.
              </p>
            </div>

            <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 border border-white/20">
              <h3 className="text-xl text-[#D4C6A6] mb-4">Individuelle Pflege</h3>
              <p className="text-white/80">
                Du erhältst eine auf dein Blond abgestimmte Pflegeroutine, damit deine Farbe lange strahlend bleibt.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-[#b4b1aa]">
        <div className="container mx-auto px-4">
          <h2 className="font-serif text-3xl md:text-4xl text-[#D4C6A6] mb-10 text-center">Unsere Ergebnisse</h2>

          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-md border border-white/10 bg-black/15 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="relative h-52 rounded-md overflow-hidden">
                    <Image src="/ergebnisse/blond-2-vorher.jpg" alt="Blond Vorher" fill className="object-cover" />
                  </div>
                  <p className="mt-2 text-center text-sm text-[#D4C6A6]">Vorher</p>
                </div>
                <div>
                  <div className="relative h-52 rounded-md overflow-hidden">
                    <Image src="/ergebnisse/blond-2-nachher.jpg" alt="Blond Nachher" fill className="object-cover" />
                  </div>
                  <p className="mt-2 text-center text-sm text-[#D4C6A6]">Nachher</p>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-white/10 bg-black/15 p-4">
              <div className="relative h-52 rounded-md overflow-hidden">
                <Image src="/ergebnisse/blond-1-nachher.jpg" alt="Blond Ergebnis" fill className="object-cover" />
              </div>
              <p className="mt-2 text-center text-sm text-[#D4C6A6]">Blond-Ergebnis</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-4 md:pb-8 bg-[#b4b1aa]">
        <div className="container mx-auto px-4">
          <p className="text-center text-white/80">
            Auch interessant:{" "}
            <Link href="/dienstleistungen/grey-blending" className="text-[#D4C6A6] hover:text-white transition-colors">
              Grey Blending
            </Link>
          </p>
        </div>
      </section>


      {/* Abschluss: zurück zum Formular oben (nur EIN Formular je Seite). */}
      <section className="py-14 bg-[#b4b1aa] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="font-serif text-2xl md:text-3xl text-white mb-3">Bereit für dein Blond?</h2>
          <p className="text-white/80 mb-6">Unverbindlich in unter einer Minute – Teresa meldet sich persönlich.</p>
          <Link
            href="#kontakt-formular"
            className="inline-flex justify-center items-center px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#D4C6A6] to-[#B8A082] rounded-full hover:from-[#B8A082] hover:to-[#D4C6A6] hover:scale-[1.02] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4C6A6]/50 focus:ring-offset-2 shadow-lg"
          >
            Blond-Termin anfragen
          </Link>
        </div>
      </section>

      <SiteFooter />

      {/* Feste Leiste auf dem Handy: springt zum Formular oben auf dieser Seite. */}
      <KontaktStickyBar />
    </div>
  )
}
