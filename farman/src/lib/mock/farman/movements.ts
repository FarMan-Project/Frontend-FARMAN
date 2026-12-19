// Parcours du lot (FarMan, /farman-api/batches/...) : répartition d'une réception, transferts, scissions,
// fusions, mises bas, sevrages, animaux identifiés, sorties et clôture (4b). Chaque mouvement passe par le
// registre de l'effectif et, quand une quantité change de lot, par un lien de généalogie.
import type { Batch, DB } from "@/lib/domain/types";
import { batchCode } from "@/lib/domain/rules";
import { profileById, type BreedingProfile } from "@/lib/domain/profiles";
import { findPen } from "@/lib/domain/spaces";
import { addDays, todayISO } from "@/lib/format";
import { pushNotification } from "../alerts";
import { uid } from "../util";
import { Refusal, addOutput, audit, batchEvent, defineHandlers, managersOfAgency, moveHeadcount, nextSeq, refuse, requireActiveAgency, requireBatchInScope, requirePenInScope, withinWindow, type Ctx } from "../core";
import type { Role } from "@/lib/domain/types";
import { checkPenFor, closeBatch, createBatch, subCode } from "./lots";

const positiveInt = (n: number) => Number.isInteger(n) && n > 0;

/** Lot ouvert du périmètre, à la version attendue quand elle est fournie. */
function openBatch(db: DB, ctx: Ctx, role: Role, batchId: string, version?: number): { batch: Batch; profile: BreedingProfile } {
  const batch = requireBatchInScope(db, ctx, role, batchId);
  if (version !== undefined && batch.version !== version) throw new Refusal("version_conflict", "conflict", batch.version);
  if (batch.state === "closed") refuse("already_closed");
  const profile = profileById(db, batch.profileId);
  if (!profile) return refuse("invalid_profile");
  return { batch, profile };
}

function requireEvent(profile: BreedingProfile, event: string) {
  if (!profile.events.includes(event)) refuse("event_not_in_profile");
}

/** Date moyenne de naissance, pondérée par l'effectif (sevrage de portées d'âges voisins). */
function meanDate(parts: { date: string; count: number }[]) {
  const total = parts.reduce((s, x) => s + x.count, 0);
  const ref = parts[0].date;
  const offset = parts.reduce((s, x) => s + (Date.parse(x.date) - Date.parse(ref)) * x.count, 0) / Math.max(1, total);
  return addDays(ref, Math.round(offset / 86400000));
}

export const movementsHandlers = defineHandlers({
  /**
   * Plan de répartition (D9, 4b.2) : le business owner reçoit un lot au niveau de l'organisation et
   * le partage entre agences. Il peut refaire le plan tant que les parts ne sont pas installées.
   */
  "receipt.plan": (db, ctx, _role, _op, p) => {
    const cr = db.chickReceipts.find((c) => c.id === p.receiptId && c.organizationId === ctx.organizationId);
    if (!cr) return refuse("not_found");
    const existing = db.allocations.filter((a) => a.receiptId === cr.id);
    if (cr.installedBatchId && existing.length === 0) refuse("already_installed");
    if (p.parts.length === 0 || !p.parts.every((x) => positiveInt(x.quantity))) refuse("invalid_quantity");
    if (new Set(p.parts.map((x) => x.agencyId)).size !== p.parts.length) refuse("duplicate");
    for (const part of p.parts) {
      const agency = db.agencies.find((a) => a.id === part.agencyId && a.organizationId === ctx.organizationId);
      if (!agency) return refuse("not_found");
      requireActiveAgency(db, agency.id);
      if (agency.agencyType === "depot") refuse("depot_no_pens");
    }
    const installed = existing.filter((a) => a.status === "installed").reduce((s, a) => s + a.quantity, 0);
    if (installed + p.parts.reduce((s, x) => s + x.quantity, 0) > cr.quantity) refuse("exceeds_received");
    for (const a of existing.filter((x) => x.status === "planned")) a.status = "cancelled";
    if (!cr.code) {
      const profile = profileById(db, cr.profileId);
      if (!profile) return refuse("invalid_profile");
      const year = Number(todayISO().slice(0, 4));
      cr.code = batchCode(profile.codePrefix, year, nextSeq(db, `${ctx.organizationId}:${profile.codePrefix}:${year}`));
    }
    const now = new Date().toISOString();
    for (const part of p.parts) {
      const id = uid("alc");
      db.allocations.push({ id, organizationId: ctx.organizationId!, receiptId: cr.id, agencyId: part.agencyId, quantity: part.quantity, status: "planned", createdAt: now, createdBy: ctx.userId! });
      for (const userId of managersOfAgency(db, part.agencyId))
        pushNotification(db, {
          organizationId: ctx.organizationId!,
          userId,
          severity: "info",
          title: `Part de ${cr.code} à installer (${part.quantity})`,
          titleEn: `Share of ${cr.code} to install (${part.quantity})`,
          href: "/agence/lots/installer",
          dedupeKey: `alc:${id}`,
        });
    }
    audit(db, ctx, "receipt.plan", `${cr.code} · ${p.parts.length}`);
    return { status: "confirmed", entityId: cr.id };
  },

  /** Transfert du lot entier vers un autre espace, de la même agence ou d'une autre (4b.3). */
  "batch.transfer": (db, ctx, role, _op, p) => {
    const { batch, profile } = openBatch(db, ctx, role!, p.batchId, p.version);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    const pen = requirePenInScope(db, ctx, role!, p.penId);
    if (pen.id === batch.penId) refuse("same_pen");
    checkPenFor(db, pen, profile, batch.currentCount, p.waiverReason);
    const from = findPen(db, batch.penId);
    batch.penId = pen.id;
    batch.agencyId = pen.agencyId;
    batch.version++;
    batchEvent(db, ctx, batch.id, "transferred", `${from?.name ?? "—"} → ${pen.name}${p.waiverReason ? ` · dérogation: ${p.waiverReason}` : ""}`);
    return { status: "confirmed", entityId: batch.id };
  },

  /**
   * Scission (4b.3) : chaque part devient un sous-lot lié au lot d'origine, dans l'espace choisi.
   * Un transfert partiel est une scission en une part. Le coût d'achat suit les animaux.
   */
  "batch.split": (db, ctx, role, _op, p) => {
    const { batch, profile } = openBatch(db, ctx, role!, p.batchId, p.version);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    if (p.parts.length === 0 || !p.parts.every((x) => positiveInt(x.quantity))) refuse("invalid_quantity");
    if (p.parts.reduce((s, x) => s + x.quantity, 0) > batch.currentCount) refuse("exceeds_headcount");
    const children: string[] = [];
    for (const part of p.parts) {
      const pen = requirePenInScope(db, ctx, role!, part.penId);
      checkPenFor(db, pen, profile, part.quantity, part.waiverReason, pen.id === batch.penId ? part.quantity : 0);
      const share = batch.purchaseCost === null ? null : (batch.purchaseCost * part.quantity) / batch.currentCount;
      const childId = uid("bat");
      moveHeadcount(db, ctx, batch, "split_out", -part.quantity, { activityDate: p.activityDate, sourceId: childId });
      if (share !== null) batch.purchaseCost = batch.purchaseCost! - share;
      const child = createBatch(db, ctx, {
        id: childId,
        profile,
        pen,
        breedId: batch.breedId,
        hatchDate: batch.hatchDate,
        hatchEstimated: batch.hatchEstimated,
        count: part.quantity,
        name: part.name || `${batch.name} · ${pen.name}`,
        origin: "split",
        purchaseCost: share,
        code: subCode(db, batch.code, batch.id),
        entryKind: "split_in",
        inputs: [{ inputType: "batch", inputId: batch.id, quantity: part.quantity, kind: "split" }],
        activityDate: p.activityDate,
        detail: `${batch.code} → ${pen.name}`,
      });
      child.state = batch.state;
      child.categoryId = batch.categoryId;
      children.push(child.code);
    }
    batchEvent(db, ctx, batch.id, "split", children.join(", "));
    return { status: "confirmed", entityId: batch.id };
  },

  /** Fusion (4b.3) : les lots sources rejoignent le lot cible, puis sont clôturés. */
  "batch.merge": (db, ctx, role, _op, p) => {
    const { batch: target, profile } = openBatch(db, ctx, role!, p.targetBatchId, p.version);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    const ids = Array.from(new Set(p.sourceBatchIds));
    if (ids.length === 0 || ids.includes(target.id)) refuse("invalid_merge");
    const sources = ids.map((id) => openBatch(db, ctx, role!, id).batch);
    if (sources.some((s) => s.profileId !== target.profileId)) refuse("profile_mismatch");
    const pen = findPen(db, target.penId)!;
    const incoming = sources.filter((s) => s.penId !== target.penId).reduce((s, b) => s + b.currentCount, 0);
    checkPenFor(db, pen, profile, incoming, p.waiverReason);
    for (const s of sources) {
      const q = s.currentCount;
      if (q > 0) {
        moveHeadcount(db, ctx, s, "merge_out", -q, { activityDate: p.activityDate, sourceId: target.id });
        moveHeadcount(db, ctx, target, "merge_in", q, { activityDate: p.activityDate, sourceId: s.id });
      }
      db.lotLinks.push({ id: uid("lnk"), organizationId: target.organizationId, inputType: "batch", inputId: s.id, outputBatchId: target.id, quantity: q, kind: "merge", activityDate: p.activityDate, at: new Date().toISOString(), by: ctx.userId! });
      if (s.purchaseCost !== null) {
        target.purchaseCost = (target.purchaseCost ?? 0) + s.purchaseCost;
        s.purchaseCost = 0;
      }
      batchEvent(db, ctx, s.id, "merged", `→ ${target.code}`);
      closeBatch(db, ctx, s, p.activityDate, false);
    }
    batchEvent(db, ctx, target.id, "merged", sources.map((s) => s.code).join(", "));
    return { status: "confirmed", entityId: target.id };
  },

  /**
   * Sortie (4b.6) : abattage ou réforme vers le stock de sortie, ou mort d'animaux identifiés.
   * Les ventes passent par `sale.create`, les vols et pertes par `loss.declare`, la mortalité courante par le journal.
   */
  "batch.exit": (db, ctx, role, op, p) => {
    const { batch, profile } = openBatch(db, ctx, role!, p.batchId);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    if (!positiveInt(p.quantity)) refuse("invalid_quantity");
    if (p.quantity > batch.currentCount) refuse("exceeds_headcount");
    const animals = (p.animalIds ?? []).map((id) => db.animals.find((a) => a.id === id && a.batchId === batch.id && a.status === "present"));
    if (animals.some((a) => !a) || (animals.length > 0 && animals.length !== p.quantity)) refuse("invalid_animals");
    let sourceId: string | undefined;
    if (p.kind === "death") {
      if (!p.causeId) refuse("cause_required");
      // La mort d'animaux identifiés entre aussi au journal : la mortalité reste un seul indicateur.
      sourceId = uid("jr");
      db.journal.push({ id: sourceId, organizationId: batch.organizationId, operationId: op, batchId: batch.id, penId: batch.penId, type: "mortality", activityDate: p.activityDate, recordedAt: new Date().toISOString(), author: ctx.userId!, mortality: p.quantity, mortalityCauseId: p.causeId, note: p.note });
    } else {
      if (!p.product || !profile.outputs.includes(p.product)) refuse("invalid_product");
      addOutput(db, batch.organizationId, batch.agencyId, p.product!, p.quantity);
    }
    moveHeadcount(db, ctx, batch, p.kind, -p.quantity, { activityDate: p.activityDate, sourceId, animalIds: p.animalIds, note: p.note });
    const status = p.kind === "slaughter" ? "slaughtered" : p.kind === "cull" ? "culled" : "dead";
    for (const a of animals) Object.assign(a!, { status, exitedAt: p.activityDate });
    batchEvent(db, ctx, batch.id, "exit", `${p.kind} ${p.quantity}${p.product ? ` → ${p.product}` : ""}`);
    return { status: "confirmed", entityId: batch.id };
  },

  /** Clôture (4b.7) : effectif nul, bilan figé, vide sanitaire de l'espace au choix. */
  "batch.close": (db, ctx, role, _op, p) => {
    const { batch } = openBatch(db, ctx, role!, p.batchId, p.version);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    closeBatch(db, ctx, batch, p.activityDate, p.sanitaryBreak);
    audit(db, ctx, "batch.close", batch.code);
    return { status: "confirmed", entityId: batch.id };
  },

  /** Animal identifié (4b.5) : un numéro de boucle dans un lot d'un profil en suivi individuel ou mixte. */
  "animal.register": (db, ctx, role, _op, p) => {
    const { batch, profile } = openBatch(db, ctx, role!, p.batchId);
    if (profile.tracking === "collective") refuse("tracking_collective");
    const tag = p.tag.trim().toUpperCase();
    if (!tag) refuse("tag_required");
    if (db.animals.some((a) => a.organizationId === batch.organizationId && a.tag === tag)) refuse("tag_taken");
    if (db.animals.filter((a) => a.batchId === batch.id && a.status === "present").length >= batch.currentCount) refuse("exceeds_headcount");
    const id = uid("ani");
    db.animals.push({ id, organizationId: batch.organizationId, batchId: batch.id, tag, sex: p.sex, birthDate: p.birthDate, status: "present", enteredAt: todayISO(), note: p.note?.trim() || undefined });
    batchEvent(db, ctx, batch.id, "animal", tag);
    return { status: "confirmed", entityId: id };
  },

  /** Mise bas (4b.4) : une portée devient un lot de porcelets lié à sa mère et au lot de la mère. */
  "batch.farrow": (db, ctx, role, _op, p) => {
    const { batch, profile } = openBatch(db, ctx, role!, p.batchId);
    requireEvent(profile, "farrowing");
    withinWindow(db, ctx.organizationId!, p.activityDate);
    const mother = db.animals.find((a) => a.id === p.motherAnimalId && a.batchId === batch.id && a.status === "present" && a.sex === "female");
    if (!mother) return refuse("invalid_animals");
    if (!positiveInt(p.bornAlive) || !Number.isInteger(p.stillborn) || p.stillborn < 0) refuse("invalid_quantity");
    const pen = p.penId ? requirePenInScope(db, ctx, role!, p.penId) : findPen(db, batch.penId)!;
    checkPenFor(db, pen, profile, p.bornAlive, p.waiverReason);
    const litter = createBatch(db, ctx, {
      profile,
      pen,
      breedId: batch.breedId,
      hatchDate: p.activityDate,
      hatchEstimated: false,
      count: p.bornAlive,
      name: p.name || `Portée ${mother.tag}`,
      origin: "birth",
      purchaseCost: 0,
      motherAnimalId: mother.id,
      entryKind: "birth",
      inputs: [{ inputType: "batch", inputId: batch.id, quantity: p.bornAlive, kind: "birth" }],
      activityDate: p.activityDate,
      detail: `${mother.tag} · ${p.bornAlive} nés vivants, ${p.stillborn} mort-nés`,
    });
    batchEvent(db, ctx, batch.id, "birth", `${mother.tag} → ${litter.code} (${p.bornAlive})`);
    return { status: "confirmed", entityId: litter.id };
  },

  /** Sevrage (4b.4) : une ou plusieurs portées forment une bande ; les portées sont clôturées. */
  "batch.wean": (db, ctx, role, _op, p) => {
    const ids = Array.from(new Set(p.batchIds));
    if (ids.length === 0) refuse("invalid_merge");
    const litters = ids.map((id) => openBatch(db, ctx, role!, id));
    const profile = litters[0].profile;
    if (litters.some((l) => l.batch.profileId !== profile.id)) refuse("profile_mismatch");
    requireEvent(profile, "weaning");
    withinWindow(db, ctx.organizationId!, p.activityDate);
    const pen = requirePenInScope(db, ctx, role!, p.penId);
    const count = litters.reduce((s, l) => s + l.batch.currentCount, 0);
    if (count <= 0) refuse("invalid_quantity");
    const leaving = litters.filter((l) => l.batch.penId === pen.id).reduce((s, l) => s + l.batch.currentCount, 0);
    checkPenFor(db, pen, profile, count, p.waiverReason, leaving);
    const dates = litters.map((l) => ({ date: l.batch.hatchDate, count: l.batch.currentCount }));
    const cost = litters.some((l) => l.batch.purchaseCost !== null) ? litters.reduce((s, l) => s + (l.batch.purchaseCost ?? 0), 0) : null;
    const band = createBatch(db, ctx, {
      profile,
      pen,
      breedId: litters[0].batch.breedId,
      hatchDate: meanDate(dates),
      hatchEstimated: new Set(dates.map((d) => d.date)).size > 1,
      count,
      name: p.name,
      origin: "weaning",
      purchaseCost: cost,
      entryKind: "merge_in",
      inputs: litters.map((l) => ({ inputType: "batch" as const, inputId: l.batch.id, quantity: l.batch.currentCount, kind: "weaning" as const })),
      activityDate: p.activityDate,
      detail: litters.map((l) => l.batch.code).join(", "),
    });
    for (const { batch } of litters) {
      if (batch.currentCount > 0) moveHeadcount(db, ctx, batch, "merge_out", -batch.currentCount, { activityDate: p.activityDate, sourceId: band.id });
      batch.purchaseCost = batch.purchaseCost === null ? null : 0;
      batchEvent(db, ctx, batch.id, "weaned", `→ ${band.code}`);
      closeBatch(db, ctx, batch, p.activityDate, false);
    }
    return { status: "confirmed", entityId: band.id };
  },
});
