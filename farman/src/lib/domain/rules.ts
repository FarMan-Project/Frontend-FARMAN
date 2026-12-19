import type { Batch, BatchState, Category, DB, Pen, Unit, Vocation } from "./types";
import { isPen, vocationOf } from "./spaces";

/** Weighted average cost (PR-05): CMP' = (Q×CMP + q×c) / (Q+q). */
export function nextCmp(qty: number, cmp: number, inQty: number, inCost: number): number {
  if (inQty <= 0) throw new Error("quantity must be positive");
  const total = qty + inQty;
  if (total <= 0) return inCost;
  return (Math.max(qty, 0) * cmp + inQty * inCost) / (Math.max(qty, 0) + inQty);
}

/** Validates a receipt cost: missing cost refused; zero only for an explicit donation with reason. */
export function validateReceiptCost(
  unitCost: number | null | undefined,
  donation: boolean,
  reason?: string,
): string | null {
  if (donation) {
    if (unitCost !== 0) return "donation_cost_must_be_zero";
    if (!reason || reason.trim().length < 3) return "donation_reason_required";
    return null;
  }
  if (unitCost === null || unitCost === undefined || Number.isNaN(unitCost)) return "cost_required";
  if (unitCost <= 0) return "cost_required";
  return null;
}

/** Capacity (PR-07, SU-03): present + reservations ≤ capacity. Returns available places. */
export function availableCapacity(capacity: number, present: number, reserved = 0): number {
  return Math.max(0, capacity - present - reserved);
}

export function canHost(capacity: number, present: number, reserved: number, requested: number) {
  const available = availableCapacity(capacity, present, reserved);
  return { ok: requested <= available, available };
}

export function penOccupancy(pen: Pen, batches: Batch[]): number {
  return batches
    .filter((b) => b.penId === pen.id && b.state !== "closed" && b.state !== "planned")
    .reduce((s, b) => s + b.currentCount, 0);
}

/** Allowed lifecycle transitions by vocation (SU-06). Broilers skip in_production. */
const TRANSITIONS: Record<"producing" | "broiler", Partial<Record<BatchState, BatchState[]>>> = {
  producing: { planned: ["installed"], installed: ["in_production"], in_production: ["exiting"], exiting: [] },
  broiler: { planned: ["installed"], installed: ["exiting"], exiting: [] },
};

export function allowedTransitions(vocation: Vocation, state: BatchState): BatchState[] {
  const table = vocation === "broiler" ? TRANSITIONS.broiler : TRANSITIONS.producing;
  return table[state] ?? [];
}

/** System proposal (never imposed): e.g. laying age reached. */
export function proposedTransition(batch: Batch, ageDays: number): BatchState | null {
  if (batch.vocation === "layer_eggs" && batch.state === "installed" && ageDays >= 126) return "in_production";
  if (batch.vocation === "broiler" && batch.state === "installed" && ageDays >= 42) return "exiting";
  if ((batch.vocation === "layer_chicks" || batch.vocation === "broiler_chicks") && batch.state === "installed" && ageDays >= 168)
    return "in_production";
  return null;
}

/** Category by age (FM-034: age decides, weight is a control). */
export function categoryForAge(categories: Category[], vocation: Vocation, ageDays: number): Category | undefined {
  return categories
    .filter((c) => !c.archived && c.vocation === vocation)
    .find((c) => ageDays >= c.minAgeDays && ageDays <= c.maxAgeDays);
}

export function weightOutOfRange(category: Category | undefined, meanWeightG: number | null): boolean {
  if (!category || meanWeightG === null) return false;
  if (category.minWeightG !== undefined && meanWeightG < category.minWeightG * 0.9) return true;
  if (category.maxWeightG !== undefined && meanWeightG > category.maxWeightG * 1.1) return true;
  return false;
}

const VOCATION_PREFIX: Record<Vocation, string> = {
  layer_eggs: "PON",
  broiler: "CHR",
  layer_chicks: "PSP",
  broiler_chicks: "PSC",
};

/** Readable batch code: vocation-year-sequence, independent of pen (FM-046). */
export function batchCode(vocation: Vocation, year: number, seq: number): string {
  return `${VOCATION_PREFIX[vocation]}-${year}-${String(seq).padStart(3, "0")}`;
}

/** Unit conversion only within the same dimension (PR-01). */
export function convert(value: number, from: Unit, to: Unit): number {
  if (from.dimension !== to.dimension) throw new Error("incompatible_units");
  return (value * from.toBase) / to.toBase;
}

export function ageInDays(hatchDate: string, today: string): number {
  const a = Date.parse(hatchDate + "T00:00:00Z");
  const b = Date.parse(today + "T00:00:00Z");
  return Math.max(0, Math.round((b - a) / 86400000));
}

/** Eggs classes must add up to the total (SU-02 step 4). */
export function eggsBalanced(total: number, standard: number, broken: number, downgraded: number): boolean {
  return total === standard + broken + downgraded;
}

/**
 * Consistency check (PR-01 step 6): at least one line, one pen with a vocation, and a category per vocation in use.
 * Lines and pens are spaces of the tree (3.4); a pen takes the vocation of its nearest ancestor.
 */
export function setupChecklist(db: Pick<DB, "spaces">, organizationId: string, categories: { vocation: Vocation; archived: boolean }[]) {
  const spaces = db.spaces.filter((s) => s.organizationId === organizationId && s.active);
  const pens = spaces.filter(isPen);
  const vocations = Array.from(new Set(pens.map((p) => vocationOf(db, p)).filter((v): v is Vocation => !!v)));
  return {
    hasLine: spaces.some((s) => s.spaceType === "line"),
    hasPen: vocations.length > 0,
    categoriesOk: vocations.length > 0 && vocations.every((v) => categories.some((c) => !c.archived && c.vocation === v)),
    missingCategoryFor: vocations.filter((v) => !categories.some((c) => !c.archived && c.vocation === v)),
  };
}
