import type { Batch, BatchState, Category, DB, Pen, Unit } from "./types";
import type { ProfileDefinition } from "./profiles";
import { isPen, profileIdOf } from "./spaces";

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

/**
 * Transitions permises (SU-06), lues dans le cycle de vie du profil : un profil sans production
 * (chair, engraissement) passe directement d'« installé » à « en sortie ».
 */
export function allowedTransitions(profile: Pick<ProfileDefinition, "lifecycle">, state: BatchState): BatchState[] {
  const table: Partial<Record<BatchState, BatchState[]>> = profile.lifecycle.production
    ? { planned: ["installed"], installed: ["in_production"], in_production: ["exiting"], exiting: [] }
    : { planned: ["installed"], installed: ["exiting"], exiting: [] };
  return table[state] ?? [];
}

/** Proposition du système (jamais imposée), aux âges du profil : entrée en ponte, sortie des chairs. */
export function proposedTransition(batch: Pick<Batch, "state">, profile: Pick<ProfileDefinition, "lifecycle">, ageDays: number): BatchState | null {
  const { production, proposeProductionAt, proposeExitAt } = profile.lifecycle;
  if (production && batch.state === "installed" && proposeProductionAt !== undefined && ageDays >= proposeProductionAt) return "in_production";
  const beforeExit: BatchState = production ? "in_production" : "installed";
  if (batch.state === beforeExit && proposeExitAt !== undefined && ageDays >= proposeExitAt) return "exiting";
  return null;
}

/** Category by age (FM-034: age decides, weight is a control). */
export function categoryForAge(categories: Category[], profileId: string, ageDays: number): Category | undefined {
  return categories
    .filter((c) => !c.archived && c.profileId === profileId)
    .find((c) => ageDays >= c.minAgeDays && ageDays <= c.maxAgeDays);
}

export function weightOutOfRange(category: Category | undefined, meanWeightG: number | null): boolean {
  if (!category || meanWeightG === null) return false;
  if (category.minWeightG !== undefined && meanWeightG < category.minWeightG * 0.9) return true;
  if (category.maxWeightG !== undefined && meanWeightG > category.maxWeightG * 1.1) return true;
  return false;
}

/** Code lisible du lot : préfixe du profil, année, numéro ; indépendant de l'enclos (FM-046). */
export function batchCode(prefix: string, year: number, seq: number): string {
  return `${prefix}-${year}-${String(seq).padStart(3, "0")}`;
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
 * Contrôle de cohérence (PR-01 étape 6) : au moins une ligne, un enclos rattaché à un profil,
 * et une catégorie par profil utilisé. Un enclos prend le profil de son plus proche ancêtre.
 */
export function setupChecklist(db: Pick<DB, "spaces">, organizationId: string, categories: { profileId: string; archived: boolean }[]) {
  const spaces = db.spaces.filter((s) => s.organizationId === organizationId && s.active);
  const pens = spaces.filter(isPen);
  const profiles = Array.from(new Set(pens.map((p) => profileIdOf(db, p)).filter((v): v is string => !!v)));
  const covered = (id: string) => categories.some((c) => !c.archived && c.profileId === id);
  return {
    hasLine: spaces.some((s) => s.spaceType === "line"),
    hasPen: profiles.length > 0,
    categoriesOk: profiles.length > 0 && profiles.every(covered),
    missingCategoryFor: profiles.filter((v) => !covered(v)),
  };
}
