import { googleBewertung } from "@/lib/site-info"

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
 * Fünf Sterne, anteilig gefüllt: bei 4,7 ist der letzte Stern zu 70 % gold.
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
      <span className="inline-flex text-[#DAD5CA]">
        <SternReihe groesse={groesse} />
      </span>
      <span className="absolute inset-y-0 left-0 inline-flex overflow-hidden text-[#E4A93C]" style={{ width: `${anteil}%` }}>
        <SternReihe groesse={groesse} />
      </span>
    </span>
  )
}

/** Weiße Pille „★ 4,7 · 51 Google-Bewertungen" für den ersten Bildschirm einer Seite. */
export default function GoogleBewertung({ className = "" }: { className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-[#2C2C2C] shadow-sm ${className}`}
    >
      <BewertungsSterne />
      {googleBewertung.wertText} · {googleBewertung.anzahl} Google-Bewertungen
    </p>
  )
}
