import Image from "next/image"
import Link from "next/link"
import { MapPin, Phone, Mail, Clock } from "lucide-react"
import Navigation from "@/components/Navigation"
import SiteFooter from "@/components/SiteFooter"
import AnfrageFormular from "@/components/AnfrageFormular"
import GoogleBewertung, { BewertungsSterne } from "@/components/GoogleBewertung"
import AnrufCta from "@/components/kontakt/AnrufCta"
import KontaktStickyBar from "@/components/kontakt/KontaktStickyBar"
import AnrufPopup from "@/components/kontakt/AnrufPopup"
import {
  salonTelefon,
  salonTelefonHref,
  salonEmail,
  salonAdresse,
  oeffnungszeitenKompakt,
  googleBewertung,
} from "@/lib/site-info"

/**
 * /friseur-krefeld – Zielseite der Google-Anzeigen für „Friseur Krefeld".
 * Aufbau wie /kontakt (Formular im ersten Bildschirm), dazu Inhalt zur Suche:
 * Leistungen, Ablauf, Ergebnisse, Stimmen, Lage und Fragen. Texte nur mit
 * Angaben, die schon an anderer Stelle der Website stehen.
 */

const leistungen = [
  {
    titel: "Schnitt und Styling",
    text: "Der Schnitt richtet sich nach deiner Haarstruktur, deinem Gesicht und danach, wie viel Zeit du morgens hast.",
    href: "/dienstleistungen/schnitttechniken",
    link: "Mehr zu Schnitttechniken",
  },
  {
    titel: "Farbe und Ansatz",
    text: "Ansatzfarbe, Tönung oder Glossing. Den Ton stimmen wir auf deinen Hautton ab.",
    href: "/dienstleistungen/farbtypologie",
    link: "Mehr zur Farbtypologie",
  },
  {
    titel: "Balayage und Blond",
    text: "Handgemalte Verläufe und Strähnen, von kühlem Platin bis warmem Honig.",
    href: "/balayage-krefeld",
    link: "Mehr zu Balayage",
  },
  {
    titel: "Grey Blending",
    text: "Dein Grau wird weich in die Haarfarbe eingearbeitet und nicht komplett überfärbt.",
    href: "/grey-blending-krefeld",
    link: "Mehr zu Grey Blending",
  },
  {
    titel: "Keratin",
    text: "Die Keratinbehandlung glättet und pflegt dein Haar und nimmt Frizz.",
    href: "/dienstleistungen/keratinbehandlung",
    link: "Mehr zur Keratinbehandlung",
  },
  {
    titel: "Beratung",
    text: "Farbtypologie und Stilberatung, wenn du erst herausfinden willst, was dir steht.",
    href: "/dienstleistungen/stilberatung",
    link: "Mehr zur Stilberatung",
  },
]

const ablauf = [
  {
    titel: "Anfrage",
    text: "Du wählst oben deine Behandlung und hinterlässt Name, Handynummer und E-Mail. Das dauert unter einer Minute.",
  },
  {
    titel: "Rückmeldung",
    text: "Teresa meldet sich persönlich bei dir, klärt deine Wünsche und schlägt einen Termin vor.",
  },
  {
    titel: "Termin im Salon",
    text: "Im Salon besprecht ihr zuerst, was du dir wünschst. Danach geht es an Schnitt oder Farbe.",
  },
]

const vorherNachher = [
  { vorher: "/kunde-1-vorher.jpg", nachher: "/kunde-1-nachher.jpg" },
  { vorher: "/ergebnisse/grey-blending-1-vorher.jpg", nachher: "/ergebnisse/grey-blending-1-nachher.jpg" },
]

const testimonials = [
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

const faq = [
  {
    frage: "Brauche ich einen Termin?",
    antwort:
      "Ja. Der Salon arbeitet nur mit Termin. Du fragst über das Formular an oder rufst an, und Teresa meldet sich bei dir.",
  },
  {
    frage: "Was kostet ein Besuch?",
    antwort:
      "Die Preise stehen in der Preisliste. Bei Farbe hängt der Preis von Haarlänge, Ausgangsfarbe und Ziel ab. Du bekommst vorab eine persönliche Einschätzung.",
  },
  {
    frage: "Ich weiß noch nicht, was ich möchte. Kann ich trotzdem anfragen?",
    antwort:
      "Ja. Wähle im Formular „Beratungsgespräch“ oder „Weiß ich noch nicht“. Teresa bespricht dann mit dir, was zu dir passt.",
  },
]

const knopf =
  "inline-flex justify-center items-center px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#D4C6A6] to-[#B8A082] rounded-full shadow-lg hover:scale-[1.02] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4C6A6]/50 focus:ring-offset-2"

export default function FriseurKrefeld() {
  return (
    <div className="bg-[#b4b1aa] text-white min-h-screen pb-24 md:pb-0">
      <Navigation />

      <main className="container mx-auto px-4 md:px-6">
        {/* HERO */}
        <section className="pt-10 md:pt-16 pb-6 text-center max-w-2xl mx-auto">
          <h1 className="font-serif text-3xl md:text-5xl tracking-tight leading-tight">
            Dein Friseur <span className="text-[#D4C6A6]">in Krefeld</span>
          </h1>
          <p className="mt-3 text-lg text-white/85">
            Schnitt, Farbe und Grey Blending für Damen. Anfrage in unter einer Minute.
          </p>
          <GoogleBewertung className="mt-4" />
        </section>

        {/* FORMULAR (zweistufig, ohne eigene Überschrift: die Frage des Formulars ist die Überschrift) */}
        <section id="kontakt-formular" className="scroll-mt-24 pb-14">
          <div className="mx-auto max-w-2xl rounded-2xl bg-[#F5F1E8] p-5 md:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
            <AnfrageFormular
              variante="standard"
              theme="hell"
              chrome={false}
              kopf="schlank"
              dankeUrl="/kontakt/danke"
            />
            <div className="mt-5 border-t border-black/10 pt-4">
              <AnrufCta />
            </div>
          </div>
        </section>

        {/* LEISTUNGEN */}
        <section className="pb-14 max-w-5xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-3 text-center">Leistungen im Salon</h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-white/85">
            DIE BIANCO ist ein Friseursalon für Damen in Krefeld-Egelsberg. Teresa Bianco führt den Salon selbst und
            bringt 27 Jahre Erfahrung mit.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {leistungen.map((l) => (
              <div key={l.titel} className="rounded-xl border border-white/10 bg-black/20 p-5">
                <h3 className="font-serif text-xl text-[#D4C6A6] mb-2">{l.titel}</h3>
                <p className="text-white/85 text-sm leading-relaxed">{l.text}</p>
                <Link
                  href={l.href}
                  className="mt-3 inline-flex min-h-[44px] items-center text-sm font-medium text-white underline underline-offset-4 decoration-white/40 hover:decoration-white"
                >
                  {l.link}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-white/85">
            Alle Preise findest du in der{" "}
            <Link href="/behandlungen-preise" className="text-white underline underline-offset-4">
              Preisliste
            </Link>
            .
          </p>
        </section>

        {/* ABLAUF */}
        <section className="pb-14 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-6 text-center">So läuft deine Anfrage ab</h2>
          <ol className="space-y-4">
            {ablauf.map((s, i) => (
              <li key={s.titel} className="flex items-start gap-4 rounded-xl border border-white/10 bg-black/20 p-5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#D4C6A6]/20 font-semibold text-[#D4C6A6]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-serif text-lg">{s.titel}</h3>
                  <p className="text-white/85 text-sm leading-relaxed">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-white/85">
            Der Salon arbeitet nur mit Termin, Laufkundschaft gibt es nicht. So bleibt Zeit für die Beratung.
          </p>
        </section>

        {/* VORHER / NACHHER */}
        <section className="pb-14 max-w-5xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-6 text-center">Ergebnisse aus dem Salon</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vorherNachher.map((paar, idx) => (
              <div key={idx} className="rounded-xl bg-white p-3 shadow-md">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="relative h-56 rounded-lg overflow-hidden">
                      <Image src={paar.vorher} alt="Vorher" fill className="object-cover" />
                    </div>
                    <p className="mt-2 text-center text-sm font-medium text-[#8a6420]">Vorher</p>
                  </div>
                  <div>
                    <div className="relative h-56 rounded-lg overflow-hidden">
                      <Image src={paar.nachher} alt="Nachher" fill className="object-cover" />
                    </div>
                    <p className="mt-2 text-center text-sm font-medium text-[#8a6420]">Nachher</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* STIMMEN */}
        <section className="pb-14 max-w-5xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-2 text-center">Das sagen Kundinnen</h2>
          <p className="mb-6 text-center text-white/85">
            {googleBewertung.wertText} von 5 Sternen bei {googleBewertung.anzahl} Google-Bewertungen.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-xl bg-white p-5 text-center shadow-md">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <BewertungsSterne wert={5} />
                </div>
                <p className="text-[#2C2C2C] text-sm leading-relaxed">&quot;{t.text}&quot;</p>
                <p className="mt-3 text-sm font-semibold text-[#2C2C2C]">{t.name}</p>
              </div>
            ))}
          </div>
        </section>

        {/* LAGE */}
        <section className="pb-10 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-3 text-center">So findest du uns in Krefeld</h2>
          <p className="mx-auto mb-8 max-w-2xl text-center text-white/85">
            Der Salon liegt in der Siedlung Egelsberg im Norden von Krefeld. Auch von Kempen, Meerbusch und Moers aus
            ist er mit dem Auto gut erreichbar.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-black/20">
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
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-black/20">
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
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-black/20">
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
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-black/20">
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
        <section className="pb-14 max-w-5xl mx-auto">
          <div className="h-[300px] md:h-[420px] w-full overflow-hidden rounded-xl border border-white/10 shadow-md">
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

        {/* FRAGEN */}
        <section className="pb-16 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl mb-6 text-center">Häufige Fragen</h2>
          <div className="space-y-4">
            {faq.map((f) => (
              <div key={f.frage} className="rounded-xl border border-white/10 bg-black/20 p-5">
                <h3 className="text-[#D4C6A6] font-semibold mb-1">{f.frage}</h3>
                <p className="text-white/85 text-sm leading-relaxed">{f.antwort}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <a href="#kontakt-formular" className={knopf}>
              Termin anfragen
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />
      <KontaktStickyBar />
      <AnrufPopup />
    </div>
  )
}
