import type { Batch, JournalEntry } from "./types";

// All metrics return null when data is insufficient (R6 → displayed as N/A).

export function mortalityRate(batch: Batch, journal: JournalEntry[]): number | null {
  if (batch.initialCount <= 0) return null;
  const dead = journal.filter((j) => j.batchId === batch.id && j.type === "mortality").reduce((s, j) => s + (j.mortality ?? 0), 0);
  return (dead / batch.initialCount) * 100;
}

/** Laying rate for a date: eggs collected / hens present. */
export function layingRate(eggs: number | null, hens: number): number | null {
  if (eggs === null || hens <= 0) return null;
  return (eggs / hens) * 100;
}

export function eggsOn(batchIds: string[], journal: JournalEntry[], date: string): number | null {
  const entries = journal.filter((j) => j.type === "eggs" && j.activityDate === date && batchIds.includes(j.batchId));
  if (entries.length === 0) return null;
  return entries.reduce((s, j) => s + (j.eggsTotal ?? 0), 0);
}

/** Ration in g/bird/day for a date. */
export function rationPerBird(batch: Batch, journal: JournalEntry[], date: string): number | null {
  const feed = journal.filter((j) => j.batchId === batch.id && j.type === "feed" && j.activityDate === date);
  if (feed.length === 0 || batch.currentCount <= 0) return null;
  const kg = feed.reduce((s, j) => s + (j.feedKg ?? 0), 0);
  return (kg * 1000) / batch.currentCount;
}

export function meanWeightG(entry: JournalEntry): number | null {
  if (!entry.sampleSize || !entry.sampleWeightKg) return null;
  return (entry.sampleWeightKg * 1000) / entry.sampleSize;
}

export function latestWeightG(batchId: string, journal: JournalEntry[]): number | null {
  const w = journal
    .filter((j) => j.batchId === batchId && j.type === "weighing")
    .sort((a, b) => b.activityDate.localeCompare(a.activityDate))[0];
  return w ? meanWeightG(w) : null;
}

/** Feed conversion ratio (broilers): feed consumed (kg) / live weight produced (kg). */
export function feedConversion(batch: Batch, journal: JournalEntry[]): number | null {
  if (batch.vocation !== "broiler") return null;
  const w = latestWeightG(batch.id, journal);
  if (w === null) return null;
  const feedKg = journal.filter((j) => j.batchId === batch.id && j.type === "feed").reduce((s, j) => s + (j.feedKg ?? 0), 0);
  const produced = (w / 1000) * batch.currentCount - 0.04 * batch.initialCount; // chick ~40 g
  if (produced <= 0 || feedKg <= 0) return null;
  return feedKg / produced;
}

export function weightSeries(batchId: string, journal: JournalEntry[]) {
  return journal
    .filter((j) => j.batchId === batchId && j.type === "weighing")
    .sort((a, b) => a.activityDate.localeCompare(b.activityDate))
    .map((j) => ({ date: j.activityDate, value: meanWeightG(j) }));
}

export function pct(n: number | null, digits = 1): string | null {
  return n === null ? null : n.toFixed(digits);
}
