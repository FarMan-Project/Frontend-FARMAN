import type { Batch, BatchStatus, ISODate, JournalEntry, Pen } from "@/lib/domain/types"

/**
 * Règles de calcul des indicateurs (glossaire du CdC), indépendantes de
 * l'interface. R6 : quand les données manquent, on renvoie `null`
 * (affiché `—`), jamais 0.
 */

export const ACTIVE_STATUSES: BatchStatus[] = ["installed", "producing", "exiting"]

export function isActive(b: Pick<Batch, "status">): boolean {
  return ACTIVE_STATUSES.includes(b.status)
}

export interface Ratio {
  value: number
  numerator: number
  denominator: number
}

/** Effectif présent : somme des effectifs courants des lots actifs. */
export function presentHeadcount(batches: Pick<Batch, "status" | "currentCount">[]): number {
  return batches.filter(isActive).reduce((s, b) => s + b.currentCount, 0)
}

/**
 * Taux de ponte d'une journée : œufs collectés (cassés compris) / poules
 * présentes, en %. Ne compte que les lots ayant une collecte saisie ce jour-là.
 */
export function layingRate(
  batches: Pick<Batch, "id" | "status" | "currentCount">[],
  entries: Pick<JournalEntry, "batchId" | "activityDate" | "eggsCollected">[],
  day: ISODate,
): Ratio | null {
  let eggs = 0
  let hens = 0
  for (const b of batches.filter((x) => x.status === "producing")) {
    const e = entries.find((x) => x.batchId === b.id && x.activityDate === day && x.eggsCollected !== undefined)
    if (!e) continue
    eggs += e.eggsCollected!
    hens += b.currentCount
  }
  if (hens === 0) return null
  return { value: (eggs / hens) * 100, numerator: eggs, denominator: hens }
}

/** Mortalité déclarée au journal sur une période, rapportée à l'effectif présent. */
export function periodMortality(
  batches: Pick<Batch, "id" | "status" | "currentCount">[],
  entries: Pick<JournalEntry, "batchId" | "activityDate" | "mortality">[],
  from: ISODate,
  to: ISODate,
): Ratio | null {
  const active = batches.filter(isActive)
  const ids = new Set(active.map((b) => b.id))
  const inPeriod = entries.filter((e) => ids.has(e.batchId) && e.activityDate >= from && e.activityDate <= to && e.mortality !== undefined)
  const head = active.reduce((s, b) => s + b.currentCount, 0)
  if (inPeriod.length === 0 || head === 0) return null
  const dead = inPeriod.reduce((s, e) => s + (e.mortality ?? 0), 0)
  return { value: (dead / head) * 100, numerator: dead, denominator: head }
}

/** Occupation réelle d'un enclos : sujets des lots actifs hébergés. */
export function penOccupancy(pen: Pick<Pen, "id" | "capacity">, batches: Pick<Batch, "penId" | "status" | "currentCount">[]): Ratio {
  const used = batches.filter((b) => b.penId === pen.id && isActive(b)).reduce((s, b) => s + b.currentCount, 0)
  return { value: pen.capacity > 0 ? (used / pen.capacity) * 100 : 0, numerator: used, denominator: pen.capacity }
}

/** Occupation prévisionnelle : réelle + lots planifiés (réservations). */
export function penForecastOccupancy(
  pen: Pick<Pen, "id" | "capacity">,
  batches: Pick<Batch, "penId" | "status" | "currentCount" | "initialCount">[],
): Ratio {
  const real = penOccupancy(pen, batches).numerator
  const reserved = batches.filter((b) => b.penId === pen.id && b.status === "planned").reduce((s, b) => s + b.initialCount, 0)
  const used = real + reserved
  return { value: pen.capacity > 0 ? (used / pen.capacity) * 100 : 0, numerator: used, denominator: pen.capacity }
}

export interface ProvisionalResult {
  /** Recettes − coûts des lots au coût connu. */
  value: number
  /** Lots exclus faute de coût (« à renseigner », D-03). */
  excluded: string[]
  included: number
}

/** Résultat estimé provisoire des lots actifs (propriétaire uniquement). */
export function provisionalResult(
  batches: Pick<Batch, "code" | "status" | "cumulativeCost" | "cumulativeRevenue">[],
): ProvisionalResult | null {
  const active = batches.filter(isActive)
  const known = active.filter((b) => b.cumulativeCost !== undefined)
  if (known.length === 0) return null
  return {
    value: known.reduce((s, b) => s + (b.cumulativeRevenue ?? 0) - b.cumulativeCost!, 0),
    excluded: active.filter((b) => b.cumulativeCost === undefined).map((b) => b.code),
    included: known.length,
  }
}

/** Dernière date de saisie d'un lot, ou `null` si aucune. */
export function lastEntryDate(batchId: string, entries: Pick<JournalEntry, "batchId" | "activityDate">[]): ISODate | null {
  const dates = entries.filter((e) => e.batchId === batchId).map((e) => e.activityDate)
  return dates.length ? dates.sort().at(-1)! : null
}

/**
 * Saisie due / en retard (keepalive, CdC §2.3) : un lot actif sans saisie
 * depuis plus de `delayDays` jours est en retard. Les enclos vides ou en
 * vide sanitaire sont exclus en amont.
 */
export function entryStatus(last: ISODate | null, today: ISODate, delayDays = 1): "received" | "due" | "late" {
  if (last === today) return "received"
  if (!last) return "late"
  const gap = Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000)
  return gap > delayDays ? "late" : "due"
}
