// Création et clôture des lots, communes à l'installation, aux répartitions, scissions, mises bas et sevrages (4b).
import type { Batch, DB, HeadcountKind, HealthDue, LotLink, Pen } from "@/lib/domain/types";
import type { BreedingProfile } from "@/lib/domain/profiles";
import { ageInDays, availableCapacity, batchCode, categoryForAge, penOccupancy } from "@/lib/domain/rules";
import { headcountTerms } from "@/lib/domain/lineage";
import { profileIdOf } from "@/lib/domain/spaces";
import { addDays, todayISO } from "@/lib/format";
import { uid } from "../util";
import { audit, batchEvent, moveHeadcount, nextSeq, refuse, type Ctx } from "../core";

const capitalized = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Un enclos accueille un lot de ce profil, dans la limite de sa capacité (R5) sauf dérogation motivée. */
export function checkPenFor(db: DB, pen: Pen, profile: BreedingProfile, count: number, waiverReason?: string, leaving = 0) {
  if (pen.state !== "active") refuse("pen_unavailable");
  const penProfile = profileIdOf(db, pen);
  if (penProfile && penProfile !== profile.id) refuse("pen_profile_mismatch");
  const available = availableCapacity(pen.capacity, penOccupancy(pen, db.batches) - leaving);
  if (count > available && !waiverReason?.trim()) refuse("capacity_exceeded");
}

export interface NewBatch {
  id?: string;
  profile: BreedingProfile;
  pen: Pen;
  breedId: string;
  hatchDate: string;
  hatchEstimated: boolean;
  count: number;
  name?: string;
  origin: Batch["origin"];
  purchaseCost: number | null;
  chickReceiptId?: string;
  allocationId?: string;
  motherAnimalId?: string;
  /** Code imposé (sous-lot) ; sinon un nouveau code du profil. */
  code?: string;
  /** Mouvement d'entrée de l'effectif. */
  entryKind: HeadcountKind;
  /** Liens de généalogie vers les lots d'entrée. */
  inputs?: Pick<LotLink, "inputType" | "inputId" | "quantity" | "kind">[];
  activityDate: string;
  detail: string;
}

/** Crée un lot : effectif d'entrée au registre, liens de généalogie, échéances sanitaires à venir. */
export function createBatch(db: DB, ctx: Ctx, n: NewBatch): Batch {
  const id = n.id ?? uid("bat");
  if (db.batches.some((b) => b.id === id)) refuse("duplicate");
  const today = todayISO();
  const year = Number(today.slice(0, 4));
  const code = n.code ?? batchCode(n.profile.codePrefix, year, nextSeq(db, `${ctx.organizationId}:${n.profile.codePrefix}:${year}`));
  const cat = categoryForAge(db.categories.filter((c) => c.organizationId === ctx.organizationId), n.profile.id, ageInDays(n.hatchDate, today));
  const batch: Batch = {
    id,
    organizationId: ctx.organizationId!,
    agencyId: n.pen.agencyId,
    code,
    name: n.name?.trim() || `${capitalized(n.profile.vocabulary.batch.fr)} ${n.pen.name}`,
    profileId: n.profile.id,
    profileVersion: n.profile.version,
    breedId: n.breedId,
    hatchDate: n.hatchDate,
    hatchEstimated: n.hatchEstimated,
    origin: n.origin,
    chickReceiptId: n.chickReceiptId,
    allocationId: n.allocationId,
    motherAnimalId: n.motherAnimalId,
    initialCount: n.count,
    currentCount: 0,
    categoryId: cat?.id ?? "",
    penId: n.pen.id,
    state: "installed",
    purchaseCost: n.purchaseCost,
    installedAt: today,
    version: 1,
  };
  db.batches.push(batch);
  moveHeadcount(db, ctx, batch, n.entryKind, n.count, { activityDate: n.activityDate }, false);
  for (const input of n.inputs ?? [])
    db.lotLinks.push({ id: uid("lnk"), organizationId: batch.organizationId, ...input, outputBatchId: batch.id, activityDate: n.activityDate, at: new Date().toISOString(), by: ctx.userId! });
  // Protocole sanitaire du profil : une échéance par acte encore à venir.
  for (const step of n.profile.healthPlan) {
    const dueDate = addDays(n.hatchDate, step.day);
    if (dueDate < batch.installedAt) continue;
    const item = db.items.find((i) => i.organizationId === ctx.organizationId && !i.archived && i.name === step.product);
    const due: HealthDue = { id: uid("due"), organizationId: batch.organizationId, batchId: batch.id, label: step.label.fr, ageDay: step.day, dueDate, productItemId: item?.id ?? "", status: "expected" };
    db.healthDues.push(due);
  }
  batchEvent(db, ctx, batch.id, n.origin === "birth" ? "birth" : "installed", n.detail);
  audit(db, ctx, "batch.create", batch.code);
  return batch;
}

/** Code d'un sous-lot : le code du lot d'origine suivi d'un numéro d'ordre. */
export const subCode = (db: DB, parentCode: string, parentKey: string) => `${parentCode}-${nextSeq(db, `sub:${parentKey}`)}`;

/** Clôture (4b.7) : effectif nul, bilan figé, vide sanitaire de l'espace s'il n'héberge plus rien. */
export function closeBatch(db: DB, ctx: Ctx, batch: Batch, activityDate: string, sanitaryBreak: boolean) {
  if (batch.state === "closed") refuse("already_closed");
  if (batch.currentCount !== 0) refuse("headcount_not_zero");
  const ids = new Set([batch.id]);
  batch.closing = {
    terms: headcountTerms(db, batch.id),
    feedKg: db.journal.filter((j) => ids.has(j.batchId) && j.type === "feed").reduce((s, j) => s + (j.feedKg ?? 0), 0),
    salesTotal: db.sales.filter((x) => x.batchId === batch.id).reduce((s, x) => s + x.total, 0),
    sold: db.sales.filter((x) => x.batchId === batch.id).reduce((s, x) => s + x.quantity, 0),
    days: ageInDays(batch.installedAt, activityDate),
    closedBy: ctx.userId!,
  };
  batch.state = "closed";
  batch.closedAt = activityDate;
  batch.version++;
  for (const d of db.healthDues.filter((x) => x.batchId === batch.id && x.status === "expected")) d.status = "postponed";
  const pen = db.spaces.find((s) => s.id === batch.penId);
  const stillHosted = db.batches.some((b) => b.penId === batch.penId && b.id !== batch.id && b.state !== "closed");
  if (sanitaryBreak && pen && pen.spaceType === "pen" && !stillHosted) {
    pen.state = "sanitary_break";
    pen.version++;
  }
  batchEvent(db, ctx, batch.id, "closed", sanitaryBreak && !stillHosted ? "vide sanitaire" : "");
}
