import type { Batch, DB, JournalEntry } from "@/lib/domain/types";
import { ageInDays, penOccupancy } from "@/lib/domain/rules";
import { addDays, todayISO } from "@/lib/format";
import { findPen } from "@/lib/domain/spaces";

export const activeBatches = (db: DB, organizationId: string) => db.batches.filter((b) => b.organizationId === organizationId && b.state !== "closed" && b.state !== "planned");

export function lastEntryByPen(db: DB, penId: string): string | null {
  let last: string | null = null;
  for (const j of db.journal) if (j.penId === penId && (!last || j.activityDate > last)) last = j.activityDate;
  return last;
}

export function batchAge(b: Batch, today = todayISO()) {
  return ageInDays(b.hatchDate, today);
}

/** One row per day for the last `days` days, with nulls where no entry exists (R6). */
export function dailySeries(journal: JournalEntry[], days: number, pick: (entries: JournalEntry[]) => number | null, today = todayISO()) {
  const byDay = new Map<string, JournalEntry[]>();
  for (const j of journal) {
    const arr = byDay.get(j.activityDate);
    if (arr) arr.push(j);
    else byDay.set(j.activityDate, [j]);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, -(days - 1 - i));
    const entries = byDay.get(date) ?? [];
    return { date, value: entries.length ? pick(entries) : null };
  });
}

export function occupancyOf(db: DB, penId: string) {
  const pen = findPen(db, penId)!;
  return penOccupancy(pen, db.batches);
}

/** Inputs consumed by a batch, valued at the CMP in force (owner only). */
export function batchCosts(db: DB, b: Batch) {
  const inputs = db.movements.filter((m) => m.batchId === b.id && m.type === "consumption").reduce((s, m) => s + -m.quantity * m.unitCost, 0);
  const sales = db.sales.filter((s) => s.batchId === b.id).reduce((s, x) => s + x.total, 0);
  return { purchase: b.purchaseCost, inputs, sales };
}

export function nameOf(db: DB, userId: string) {
  return db.users.find((u) => u.id === userId)?.name ?? "—";
}
