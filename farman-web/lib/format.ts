import type { ISODate, Locale } from "@/lib/domain/types"

/**
 * Formatage local FarMan (farman_design_system.md, « Voice & Content »).
 * Montants : `1 060 000 FCFA` · dates : `27/11/2026` · heures : `14:32` · âge : `S18`.
 */

const NARROW_NBSP = " "

/** Libellé affiché de la devise : XAF s'affiche « FCFA ». */
export function currencyLabel(code: string): string {
  return code === "XAF" ? "FCFA" : code
}

export function formatNumber(value: number, locale: Locale = "fr", digits = 0): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
    .format(value)
    .replace(/ /g, NARROW_NBSP)
}

/** `1 060 000 FCFA`. Avec `signed`, préfixe `+ ` ou `− `. */
export function formatMoney(
  value: number,
  currency = "XAF",
  { locale = "fr", signed = false }: { locale?: Locale; signed?: boolean } = {},
): string {
  const abs = formatNumber(Math.abs(value), locale)
  const sign = signed ? (value > 0 ? "+ " : value < 0 ? "− " : "") : value < 0 ? "− " : ""
  return `${sign}${abs} ${currencyLabel(currency)}`
}

/** Pourcentage avec virgule décimale en français : `1,2 %`. */
export function formatPercent(value: number, locale: Locale = "fr", digits = 1): string {
  const n = formatNumber(value, locale, digits)
  return locale === "fr" ? `${n}${NARROW_NBSP}%` : `${n}%`
}

export function formatDate(date: ISODate | Date, locale: Locale = "fr"): string {
  const d = typeof date === "string" ? new Date(`${date}T00:00:00`) : date
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d)
}

export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d)
}

const DAY_MS = 86_400_000

/** Âge en jours depuis J0 (date d'éclosion). */
export function ageInDays(hatchDate: ISODate, today: Date = new Date()): number {
  const start = new Date(`${hatchDate}T00:00:00`).getTime()
  const now = new Date(today.toDateString()).getTime()
  return Math.max(0, Math.floor((now - start) / DAY_MS))
}

/** Âge en semaines au format `S18` (semaine entamée, S01 = J0 à J6). */
export function formatWeekAge(hatchDate: ISODate, today: Date = new Date()): string {
  const week = Math.floor(ageInDays(hatchDate, today) / 7) + 1
  return `S${String(week).padStart(2, "0")}`
}

/** Valeur inconnue : `—` (R6, jamais 0). */
export const UNKNOWN = "—"
