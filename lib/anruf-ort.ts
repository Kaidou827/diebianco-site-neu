/**
 * lib/anruf-ort.ts
 * ─────────────────────────────────────────────────────────────────────────
 * Wo sitzt ein Anruf-Knopf (tel:-Link)? Für die anonyme Zählung, welcher Knopf
 * gesehen und geklickt wird. Vorrang hat data-anruf-ort am Link oder einem
 * Elternelement, sonst wird der Ort aus der Lage abgeleitet.
 * ─────────────────────────────────────────────────────────────────────────
 */

import { ANRUF_ORTE } from "@/lib/messung"

export type AnrufOrt = (typeof ANRUF_ORTE)[number]

export function anrufOrt(el: Element): AnrufOrt {
  const gesetzt = el.closest("[data-anruf-ort]")?.getAttribute("data-anruf-ort") || ""
  if ((ANRUF_ORTE as readonly string[]).includes(gesetzt) && gesetzt) return gesetzt as AnrufOrt
  if (el.closest(".db-formular")) return "formular"
  if (el.closest("footer")) return "fussbereich"
  // Liegt der Link in einem fest positionierten Element (Leiste, schwebender Knopf)?
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    if (getComputedStyle(e).position === "fixed") return "leiste"
  }
  return "seite"
}
