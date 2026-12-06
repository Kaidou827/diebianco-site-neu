import { MapPin, Phone, Mail, Clock } from "lucide-react"
import Navigation from "@/components/Navigation"
import SiteFooter from "@/components/SiteFooter"
import AnfrageFormular from "@/components/AnfrageFormular"
import ErgebnisVideo from "@/components/landing/ErgebnisVideo"
import { ergebnisseGreyBlending, videoGreyBlending } from "@/lib/ergebnisse"
import VorherNachher from "@/components/landing/VorherNachher"
import KundinnenStimmen from "@/components/landing/KundinnenStimmen"
import GoogleBewertung from "@/components/GoogleBewertung"
import TeresaVideo from "@/components/TeresaVideo"
import AnrufCta from "@/components/kontakt/AnrufCta"
import KontaktStickyBar from "@/components/kontakt/KontaktStickyBar"
import AnrufPopup from "@/components/kontakt/AnrufPopup"
import {
  salonTelefon,
  salonTelefonHref,
  salonEmail,
  salonAdresse,
  oeffnungszeitenKompakt,
} from "@/lib/site-info"



const faq = [
  {
    frage: "Wie lange dauert ein Grey-Blending-Termin?",
    antwort: "Je nach Ausgangslage meist zwischen 2 und 4 Stunden inklusive Beratung und Finish.",
  },
  {
    frage: "Wie oft muss ich nachfärben?",
    antwort:
      "Viele Kundinnen kommen in größeren Intervallen, da der Übergang bewusst weich und natürlich aufgebaut wird.",
  },
  {
    frage: "Was kostet Grey Blending?",
    antwort:
      "Der Preis hängt von Haarlänge, Ausgangston und Ziel ab. Du bekommst vorab eine persönliche Einschätzung.",
  },
  {
    frage: "Für wen ist Grey Blending geeignet?",
    antwort:
      "Ideal für alle, die graues Haar elegant integrieren und einen modernen, pflegeleichten Look möchten.",
  },
]

export default function GreyBlendingBeratungPage() {
  return (
    <div className="bg-stone text-white min-h-screen pb-24 md:pb-0">
      <Navigation />

      <main className="container mx-auto px-4 md:px-6">
        {/* HERO */}
        <section className="pt-10 md:pt-16 pb-6 text-center max-w-2xl mx-auto">
          <h1 className="font-serif text-3xl md:text-5xl tracking-tight leading-tight">
            Deine persönliche <span className="text-gold">Grey-Blending-Beratung</span>
          </h1>
          <p className="mt-3 text-lg text-white/85">
            Unverbindlich anfragen – Teresa berät dich persönlich zu deinem individuellen Grey-Blending-Look.
          </p>
          <GoogleBewertung className="mt-4" />
        </section>

        {/* FORMULAR (Deep, Grey Blending vorausgewählt) */}
        <section id="kontakt-formular" className="scroll-mt-24 pb-14">
          <div className="mx-auto max-w-2xl rounded-card bg-surface p-6 md:p-8 shadow-card">
            <h2 className="font-serif text-2xl text-ink">Beratungstermin anfragen</h2>
            <p className="mt-1 mb-5 text-taupe">Ein paar kurze Fragen – so kann Teresa deinen Look direkt einschätzen.</p>
            <AnfrageFormular
              variante="deep"
              theme="hell"
              chrome={false}
              vorauswahlBehandlung="Grey Blending"
              dankeUrl="/kontakt/danke"
            />
            <div className="mt-5 border-t border-black/10 pt-4">
              <AnrufCta />
            </div>
          </div>
        </section>

        {/* ERGEBNISSE: direkt unter dem Formular, damit Ergebnisse früh sichtbar sind */}
        <VorherNachher titel="Grey-Blending-Ergebnis" paare={[...ergebnisseGreyBlending, { vorher: "/ergebnisse/grey-blending-1-vorher.jpg", nachher: "/ergebnisse/grey-blending-1-nachher.jpg", alt: "Grey Blending" }]} davor={<ErgebnisVideo {...videoGreyBlending} />} />

        {/* STIMMEN mit Google-Herkunft */}
        <KundinnenStimmen />

        {/* VIDEO */}
        <section className="pb-14 max-w-3xl mx-auto text-center">
          <h2 className="font-serif text-2xl md:text-3xl mb-2">Lern mich kennen</h2>
          <p className="text-white/80 mb-6">Ein kurzer Einblick, wie Teresa arbeitet und was dich erwartet.</p>
          <TeresaVideo />
        </section>

        {/* FAQ */}
        <section className="pb-14 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-6 text-center">Häufige Fragen</h2>
          <div className="space-y-4">
            {faq.map((f) => (
              <div key={f.frage} className="rounded-card bg-surface p-5 text-ink shadow-card">
                <h3 className="font-serif text-lg text-ink mb-1">{f.frage}</h3>
                <p className="text-taupe text-sm leading-relaxed">{f.antwort}</p>
              </div>
            ))}
          </div>
        </section>

        {/* KONTAKTINFO */}
        <section className="pb-10 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-6 text-center">Kontakt & Öffnungszeiten</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/40">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg">Adresse</h3>
                <p className="text-white/85">
                  {salonAdresse.strasse}
                  <br />
                  {salonAdresse.ort}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/40">
                <Phone className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg">Telefon</h3>
                <a href={salonTelefonHref} className="text-white/85 hover:text-white transition-colors">
                  {salonTelefon}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/40">
                <Mail className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg">E-Mail</h3>
                <a href={`mailto:${salonEmail}`} className="text-white/85 hover:text-white transition-colors">
                  {salonEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/40">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-serif text-lg">Öffnungszeiten</h3>
                <div className="text-white/85 space-y-0.5">
                  {oeffnungszeitenKompakt.map((z) => (
                    <p key={z}>{z}</p>
                  ))}
                  <p className="text-sm italic mt-1 text-white/70">Termine nach Vereinbarung</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KARTE */}
        <section className="pb-16 max-w-5xl mx-auto">
          <div className="h-[300px] md:h-[420px] w-full overflow-hidden rounded-card shadow-card">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2492.2544250563367!2d6.564700!3d51.364700!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47b8a5c3d3a59bfb%3A0x27760c42a68b0214!2sSiedlung%20Egelsberg%201%2C%2047802%20Krefeld!5e0!3m2!1sde!2sde!4v1653389089123!5m2!1sde!2sde"
              width="100%"
              height="100%"
              style={{ border: 0, display: "block" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="DIE BIANCO Salon Standort"
              aria-label="Karte zum Standort des DIE BIANCO Salons"
            ></iframe>
          </div>
        </section>
      </main>

      <SiteFooter />
      <KontaktStickyBar />
      <AnrufPopup />
    </div>
  )
}
