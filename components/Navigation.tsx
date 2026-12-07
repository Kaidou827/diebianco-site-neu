"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { ChevronDown, Phone } from "lucide-react"
import { salonTelefon, salonTelefonHref } from "@/lib/site-info"
import { useGeoeffnet } from "@/components/kontakt/useGeoeffnet"

/*
 * Hauptmenü (aufgeräumt am 07.12.2026).
 *
 * Reihenfolge nach der anonymen Zählung (30.11.–06.12.): nach /kontakt werden
 * „Behandlungen & Preise“ (52), Startseite (49) und „Über uns“ (18) am meisten
 * aufgerufen, danach einzelne Leistungen (Schnitt 11, Grey Blending 10, Keratin 10).
 * Blog, Empfehlung und Jobs tauchen in den meistbesuchten Seiten nicht auf und
 * wandern deshalb ins Untermenü „Salon“.
 *
 * Bedingte Logik:
 * - „Termin anfragen“ scrollt sanft zum Formular, wenn die Seite eins hat
 *   (#kontakt-formular), sonst geht es zu /kontakt#kontakt-formular.
 * - Der Anruf-Knopf im Handy-Menü erscheint nur während der Öffnungszeiten.
 * - Der aktuelle Menüpunkt (und das Untermenü, in dem er liegt) ist markiert.
 * - Auf der Danke-Seite nach dem Absenden fehlt der Termin-Knopf.
 * Die Zählung der Termin-Klicks läuft über data-messung="klick_termin"
 * (components/KlickTracking.tsx), der Anruf-Link über tel:.
 */

type Eintrag = { name: string; href: string; zusatz?: string }

const leistungen: { gruppe: string; eintraege: Eintrag[] }[] = [
  {
    gruppe: "Haare",
    eintraege: [
      { name: "Grey Blending", href: "/dienstleistungen/grey-blending", zusatz: "Graue Haare weich einbinden" },
      { name: "Schnitt & Styling", href: "/dienstleistungen/schnitttechniken", zusatz: "Schnitttechniken" },
      { name: "Blond & Balayage", href: "/dienstleistungen/blond-spezialisten", zusatz: "Strähnen, Blondierung" },
      { name: "Keratinbehandlung", href: "/dienstleistungen/keratinbehandlung", zusatz: "Glatt und glänzend" },
    ],
  },
  {
    gruppe: "Beratung",
    eintraege: [
      { name: "Farbtypologie", href: "/dienstleistungen/farbtypologie" },
      { name: "Stilberatung", href: "/dienstleistungen/stilberatung" },
      { name: "Hautdiagnostik", href: "/dienstleistungen/hautdiagnostik" },
    ],
  },
]

const salon: Eintrag[] = [
  { name: "Über uns", href: "/ueber-uns" },
  { name: "Empfehlung", href: "/gemeinsam-erleben" },
  { name: "Blog", href: "/Blog" },
  { name: "Jobs", href: "/jobs" },
]

const alleLeistungen = leistungen.flatMap((g) => g.eintraege)

function istAktiv(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/")
}

/** Die Seite hat ein eigenes Anfrage-Formular? Dann scrollt der Knopf dorthin. */
function useHatFormular(pathname: string) {
  const [hat, setHat] = useState(false)
  useEffect(() => {
    setHat(Boolean(document.getElementById("kontakt-formular")))
  }, [pathname])
  return hat
}

function TerminKnopf({
  hatFormular,
  className,
  onKlick,
}: {
  hatFormular: boolean
  className: string
  onKlick?: () => void
}) {
  return (
    <Link
      href={hatFormular ? "#kontakt-formular" : "/kontakt#kontakt-formular"}
      data-messung="klick_termin"
      className={className}
      onClick={(e) => {
        onKlick?.()
        if (hatFormular) {
          e.preventDefault()
          // kurz warten, bis das Handy-Menü zu ist und die Seite wieder scrollt
          setTimeout(() => {
            document.getElementById("kontakt-formular")?.scrollIntoView({ behavior: "smooth", block: "start" })
          }, 30)
        }
      }}
    >
      Termin anfragen
    </Link>
  )
}

/** Desktop-Untermenü: öffnet bei Hover und Klick, schließt mit Esc und Klick außerhalb. */
function Untermenue({
  titel,
  aktiv,
  breit,
  children,
}: {
  titel: string
  aktiv: boolean
  breit?: boolean
  children: React.ReactNode
}) {
  const [offen, setOffen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pathname = usePathname()

  useEffect(() => setOffen(false), [pathname])
  useEffect(() => {
    if (!offen) return
    const weg = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOffen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOffen(false)
    document.addEventListener("mousedown", weg)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("mousedown", weg)
      document.removeEventListener("keydown", esc)
    }
  }, [offen])
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), [])

  return (
    <div
      ref={box}
      className="relative"
      onMouseEnter={() => {
        if (timer.current) clearTimeout(timer.current)
        setOffen(true)
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOffen(false), 250)
      }}
    >
      <button
        type="button"
        className={`flex items-center px-3 py-2 text-sm font-medium transition-colors hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 rounded ${
          aktiv ? "text-gold" : "text-white"
        }`}
        onClick={() => setOffen((o) => !o)}
        aria-expanded={offen}
        aria-haspopup="true"
      >
        {titel}
        <ChevronDown className={`ml-1 h-4 w-4 transition-transform duration-200 ${offen ? "rotate-180" : ""}`} />
      </button>
      <div
        className={`absolute left-1/2 top-full -translate-x-1/2 pt-3 transition-all duration-150 ${
          offen ? "visible opacity-100 translate-y-0" : "invisible opacity-0 -translate-y-1"
        }`}
      >
        <div
          className={`rounded-card border border-white/10 bg-ink p-5 shadow-card ${breit ? "w-[34rem]" : "w-56"}`}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function MenueLink({ e, pathname, mitZusatz }: { e: Eintrag; pathname: string; mitZusatz?: boolean }) {
  const aktiv = istAktiv(pathname, e.href)
  return (
    <Link
      href={e.href}
      aria-current={aktiv ? "page" : undefined}
      className={`block rounded-control px-3 py-2 transition-colors hover:bg-white/10 ${
        aktiv ? "text-gold" : "text-white"
      }`}
    >
      <span className="text-sm">{e.name}</span>
      {mitZusatz && e.zusatz && <span className="block text-xs text-white/50">{e.zusatz}</span>}
    </Link>
  )
}

export default function Navigation() {
  const [menueOffen, setMenueOffen] = useState(false)
  const [offenerBereich, setOffenerBereich] = useState<"leistungen" | "salon" | null>("leistungen")
  const pathname = usePathname() || "/"
  const hatFormular = useHatFormular(pathname)
  const geoeffnet = useGeoeffnet()
  const danke = pathname.endsWith("/danke")

  const leistungAktiv = alleLeistungen.some((e) => istAktiv(pathname, e.href))
  const salonAktiv = salon.some((e) => istAktiv(pathname, e.href))

  // Handy-Menü: bei Seitenwechsel schließen, Hintergrund nicht mitscrollen.
  useEffect(() => setMenueOffen(false), [pathname])
  useEffect(() => {
    if (!menueOffen) return
    const vorher = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = vorher
    }
  }, [menueOffen])
  useEffect(() => {
    // Untermenü öffnen, in dem die aktuelle Seite liegt.
    if (salonAktiv) setOffenerBereich("salon")
  }, [salonAktiv])

  const hauptLink = (href: string, name: string) => {
    const aktiv = istAktiv(pathname, href)
    return (
      <Link
        href={href}
        aria-current={aktiv ? "page" : undefined}
        className={`px-3 py-2 text-sm font-medium transition-colors hover:text-gold rounded ${
          aktiv ? "text-gold" : "text-white"
        }`}
      >
        {name}
      </Link>
    )
  }

  const goldKnopf =
    "inline-flex items-center justify-center rounded-full bg-gold font-semibold text-ink transition-colors hover:bg-gold/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink"

  return (
    <header
      // offenes Handy-Menü liegt über Sticky-Leiste (z-70) und Anruf-Hinweis (z-80) der Zielseiten
      className={`sticky top-0 border-b border-white/10 bg-ink py-4 ${menueOffen ? "z-[90]" : "z-50"}`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex h-16 items-center justify-between md:h-20">
          <div className="flex shrink-0 items-center">
            <Link href="/" className="flex items-center" aria-label="DIE BIANCO – zur Startseite">
              <Image
                src="/element-2.png"
                alt="DIE BIANCO"
                width={220}
                height={80}
                className="h-16 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          {/* Desktop */}
          <nav className="hidden items-center gap-1 whitespace-nowrap lg:flex" aria-label="Hauptmenü">
            <Untermenue titel="Leistungen" aktiv={leistungAktiv} breit>
              <div className="grid grid-cols-2 gap-6">
                {leistungen.map((g) => (
                  <div key={g.gruppe}>
                    <div className="mb-2 px-3 text-xs uppercase tracking-wider text-gold">{g.gruppe}</div>
                    {g.eintraege.map((e) => (
                      <MenueLink key={e.href} e={e} pathname={pathname} mitZusatz />
                    ))}
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t border-white/10 pt-3">
                <Link href="/behandlungen-preise" className="px-3 text-sm text-gold hover:underline">
                  Alle Behandlungen und Preise ansehen
                </Link>
              </div>
            </Untermenue>
            {hauptLink("/behandlungen-preise", "Preise")}
            {hauptLink("/ergebnisse", "Ergebnisse")}
            <Untermenue titel="Salon" aktiv={salonAktiv}>
              {salon.map((e) => (
                <MenueLink key={e.href} e={e} pathname={pathname} />
              ))}
            </Untermenue>
            {!danke && (
              <TerminKnopf hatFormular={hatFormular} className={`${goldKnopf} ml-4 px-6 py-3 text-sm`} />
            )}
          </nav>

          {/* Handy: Knopf öffnet das Menü */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-white lg:hidden"
            onClick={() => setMenueOffen((o) => !o)}
            aria-label={menueOffen ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={menueOffen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
              {menueOffen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Handy-Menü */}
      {menueOffen && (
        <div className="fixed inset-0 z-40 flex flex-col bg-ink lg:hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <Link href="/" onClick={() => setMenueOffen(false)} aria-label="DIE BIANCO – zur Startseite">
              <Image src="/element-2.png" alt="DIE BIANCO" width={180} height={60} className="h-10 w-auto object-contain" />
            </Link>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center text-white"
              onClick={() => setMenueOffen(false)}
              aria-label="Menü schließen"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-3" aria-label="Hauptmenü">
            {/* Leistungen */}
            <button
              type="button"
              className={`flex h-14 w-full items-center justify-between border-b border-white/10 px-2 text-lg ${
                leistungAktiv ? "text-gold" : "text-white"
              }`}
              onClick={() => setOffenerBereich((b) => (b === "leistungen" ? null : "leistungen"))}
              aria-expanded={offenerBereich === "leistungen"}
            >
              Leistungen
              <ChevronDown className={`h-5 w-5 transition-transform ${offenerBereich === "leistungen" ? "rotate-180" : ""}`} />
            </button>
            {offenerBereich === "leistungen" && (
              <div className="border-b border-white/10 py-2">
                {leistungen.map((g) => (
                  <div key={g.gruppe} className="mb-2">
                    <div className="px-3 pb-1 pt-2 text-xs uppercase tracking-wider text-gold">{g.gruppe}</div>
                    {g.eintraege.map((e) => {
                      const aktiv = istAktiv(pathname, e.href)
                      return (
                        <Link
                          key={e.href}
                          href={e.href}
                          onClick={() => setMenueOffen(false)}
                          aria-current={aktiv ? "page" : undefined}
                          className={`flex min-h-12 items-center rounded-control px-3 text-base ${
                            aktiv ? "text-gold" : "text-white"
                          }`}
                        >
                          {e.name}
                        </Link>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}

            {[
              { href: "/behandlungen-preise", name: "Behandlungen & Preise" },
              { href: "/ergebnisse", name: "Ergebnisse" },
            ].map((e) => {
              const aktiv = istAktiv(pathname, e.href)
              return (
                <Link
                  key={e.href}
                  href={e.href}
                  onClick={() => setMenueOffen(false)}
                  aria-current={aktiv ? "page" : undefined}
                  className={`flex h-14 items-center border-b border-white/10 px-2 text-lg ${aktiv ? "text-gold" : "text-white"}`}
                >
                  {e.name}
                </Link>
              )
            })}

            {/* Salon */}
            <button
              type="button"
              className={`flex h-14 w-full items-center justify-between border-b border-white/10 px-2 text-lg ${
                salonAktiv ? "text-gold" : "text-white"
              }`}
              onClick={() => setOffenerBereich((b) => (b === "salon" ? null : "salon"))}
              aria-expanded={offenerBereich === "salon"}
            >
              Salon
              <ChevronDown className={`h-5 w-5 transition-transform ${offenerBereich === "salon" ? "rotate-180" : ""}`} />
            </button>
            {offenerBereich === "salon" && (
              <div className="border-b border-white/10 py-2">
                {salon.map((e) => {
                  const aktiv = istAktiv(pathname, e.href)
                  return (
                    <Link
                      key={e.href}
                      href={e.href}
                      onClick={() => setMenueOffen(false)}
                      aria-current={aktiv ? "page" : undefined}
                      className={`flex min-h-12 items-center rounded-control px-3 text-base ${aktiv ? "text-gold" : "text-white"}`}
                    >
                      {e.name}
                    </Link>
                  )
                })}
              </div>
            )}
          </nav>

          {/* Unten fest: Termin, Anruf nur während der Öffnungszeiten */}
          {!danke && (
            <div className="flex gap-3 border-t border-white/10 px-4 py-4">
              <TerminKnopf
                hatFormular={hatFormular}
                onKlick={() => setMenueOffen(false)}
                className={`${goldKnopf} h-14 flex-1 text-base`}
              />
              {geoeffnet && (
                <a
                  href={salonTelefonHref}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 text-white"
                  aria-label={`Salon anrufen: ${salonTelefon}`}
                >
                  <Phone className="h-5 w-5" />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </header>
  )
}
