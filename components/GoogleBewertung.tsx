import { googleBewertung } from "@/lib/site-info"
import GoogleLogo from "@/components/landing/GoogleLogo"

const STERN_PFAD =
  "M10 1.6l2.47 5.006 5.526.803-4 3.9.944 5.503L10 14.2l-4.94 2.612.944-5.503-4-3.9 5.526-.803L10 1.6z"

function SternReihe({ groesse }: { groesse: string }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={`${groesse} flex-shrink-0 fill-current`}>
          <path d={STERN_PFAD} />
        </svg>
      ))}
    </>
  )
}

/**
 * Fünf Sterne, anteilig gefüllt: bei 4,7 ist der letzte Stern zu 70 % gefüllt. Sterne in Textfarbe, weil Gold auf heller Fläche nicht lesbar ist.
 * Ohne `wert` gilt die Google-Bewertung aus lib/site-info.
 */
export function BewertungsSterne({
  wert = googleBewertung.wert,
  groesse = "h-4 w-4",
}: {
  wert?: number
  groesse?: string
}) {
  const anteil = Math.max(0, Math.min(1, wert / 5)) * 100
  return (
    <span className="relative inline-flex" aria-hidden="true">
      <span className="inline-flex text-ink/15">
        <SternReihe groesse={groesse} />
      </span>
      <span className="absolute inset-y-0 left-0 inline-flex overflow-hidden text-ink" style={{ width: `${anteil}%` }}>
        <SternReihe groesse={groesse} />
      </span>
    </span>
  )
}

/** Helle Pille „★ 4,7 · 51 Bewertungen auf Google" für den ersten Bildschirm einer Seite. */
export default function GoogleBewertung({ className = "" }: { className?: string }) {
  return (
    <p
      className={`inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full bg-surface px-4 py-1.5 text-sm text-ink ${className}`}
    >
      <BewertungsSterne />
      <span>
        {googleBewertung.wertText} · {googleBewertung.anzahl} Bewertungen auf
      </span>
      <GoogleLogo wortmarke className="h-4 translate-y-[1px]" />
    </p>
  )
}
