/**
 * Offizielles Google-Logo (Originalfarben, Originalproportionen) aus /public.
 * `wortmarke`: Schriftzug „Google“ (512 × 168), sonst das „G“ (256 × 262).
 * Nur als Herkunftsangabe neben echten Google-Bewertungen verwenden.
 */
export default function GoogleLogo({ wortmarke = false, className = "" }: { wortmarke?: boolean; className?: string }) {
  return wortmarke ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/google-logo.svg" alt="Google" width={512} height={168} className={`inline-block h-[1.05em] w-auto ${className}`} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/google-g.svg" alt="Google" width={256} height={262} className={`inline-block h-4 w-4 ${className}`} />
  )
}
