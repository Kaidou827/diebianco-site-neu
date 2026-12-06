/**
 * Kurzes Vorher/Nachher-Video ohne Ton (4:5), läuft stumm in Schleife.
 * Nur freigegebene, stumme Fassungen verwenden (Musikfassungen nur in Anzeigen).
 */
export default function ErgebnisVideo({
  src,
  poster,
  titel,
  className = "",
}: {
  src: string
  poster: string
  titel: string
  className?: string
}) {
  return (
    <figure className={`mx-auto w-full max-w-sm rounded-card bg-surface p-3 shadow-card ${className}`}>
      <video
        className="aspect-[4/5] w-full rounded-control object-cover"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={titel}
      />
      <figcaption className="mt-2 text-center text-sm text-taupe">{titel}</figcaption>
    </figure>
  )
}
