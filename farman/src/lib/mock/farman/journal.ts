// Journal d'élevage quotidien (FarMan, /farman-api/journal-entries).
import type { CommitResult, DB, Role } from "@/lib/domain/types";
import { eggsBalanced } from "@/lib/domain/rules";
import { profileById } from "@/lib/domain/profiles";
import type { JournalPayload } from "../commands";
import { uid } from "../util";
import { refuse, anomaly, applyMovement, addOutput, batchEvent, moveHeadcount, requireBatchInScope, withinWindow, defineHandlers, type Ctx } from "../core";

function recordJournal(db: DB, ctx: Ctx, role: Role, operationId: string, p: JournalPayload): CommitResult {
  const batch = requireBatchInScope(db, ctx, role, p.batchId);
  withinWindow(db, ctx.organizationId!, p.activityDate);
  // 4a.3 : seules les mesures actives du profil du lot se saisissent, dans les états prévus.
  const profile = profileById(db, batch.profileId);
  const code = p.type === "measure" ? p.measureCode : p.type;
  const measure = profile?.measures.find((x) => x.code === code && (p.type === "measure" ? x.kind === "number" : x.kind === p.type));
  if (!measure || !measure.active) return refuse("measure_not_in_profile");
  if (measure.states && !measure.states.includes(batch.state)) refuse("measure_not_available");
  const base = {
    id: uid("jr"),
    organizationId: ctx.organizationId!,
    operationId,
    batchId: batch.id,
    penId: batch.penId,
    type: p.type,
    activityDate: p.activityDate,
    recordedAt: new Date().toISOString(),
    author: ctx.userId!,
  };
  let anomalyMsg: string | undefined;
  switch (p.type) {
    case "feed": {
      if (!p.feedItemId || !p.feedKg || p.feedKg <= 0) refuse("invalid_quantity");
      const bal = db.balances.find((b) => b.itemId === p.feedItemId && b.organizationId === ctx.organizationId && b.agencyId === batch.agencyId);
      const mv = applyMovement(db, {
        organizationId: ctx.organizationId!,
        agencyId: batch.agencyId,
        itemId: p.feedItemId!,
        type: "consumption",
        quantity: -p.feedKg!,
        batchId: batch.id,
        penId: batch.penId,
        sourceId: base.id,
        activityDate: p.activityDate,
        createdAt: base.recordedAt,
        createdBy: ctx.userId!,
      });
      if (!bal || bal.quantity < 0) {
        anomalyMsg = "insufficient_stock";
        anomaly(db, ctx.organizationId!, operationId, "insufficient_stock", `Stock insuffisant: ${p.feedKg} kg déclarés pour ${batch.code}`);
      }
      db.journal.push({ ...base, feedItemId: p.feedItemId, feedKg: p.feedKg, valuedCost: p.feedKg! * mv.unitCost });
      break;
    }
    case "water":
      if (p.waterL === undefined) refuse("invalid_quantity");
      db.journal.push({ ...base, waterL: p.waterL });
      break;
    case "eggs": {
      const t = p.eggsTotal ?? -1;
      if (t < 0 || !eggsBalanced(t, p.eggsStandard ?? 0, p.eggsBroken ?? 0, p.eggsDowngraded ?? 0)) refuse("eggs_unbalanced");
      db.journal.push({ ...base, eggsTotal: t, eggsStandard: p.eggsStandard, eggsBroken: p.eggsBroken, eggsDowngraded: p.eggsDowngraded });
      // One output-stock movement per collection; broken eggs are a loss, not stock.
      addOutput(db, ctx.organizationId!, batch.agencyId, "eggs_standard", p.eggsStandard ?? 0);
      addOutput(db, ctx.organizationId!, batch.agencyId, "eggs_downgraded", p.eggsDowngraded ?? 0);
      break;
    }
    case "mortality": {
      const q = p.mortality ?? 0;
      if (q <= 0) refuse("invalid_quantity");
      if (!p.mortalityCauseId) refuse("cause_required");
      if (q > batch.currentCount) refuse("exceeds_headcount");
      moveHeadcount(db, ctx, batch, "death", -q, { activityDate: p.activityDate, sourceId: base.id });
      db.journal.push({ ...base, mortality: q, mortalityCauseId: p.mortalityCauseId });
      batchEvent(db, ctx, batch.id, "mortality", `${q}`);
      break;
    }
    case "weighing":
      if (!p.sampleSize || !p.sampleWeightKg || p.sampleSize <= 0 || p.sampleWeightKg <= 0) refuse("invalid_quantity");
      db.journal.push({ ...base, sampleSize: p.sampleSize, sampleWeightKg: p.sampleWeightKg, method: p.method });
      break;
    case "observation":
      if (!p.note || !p.note.trim()) refuse("note_required");
      db.journal.push({ ...base, note: p.note!.trim() });
      break;
    case "measure": {
      const v = p.value;
      if (v === undefined || !Number.isFinite(v)) refuse("invalid_quantity");
      if ((measure.min !== undefined && v! < measure.min) || (measure.max !== undefined && v! > measure.max)) refuse("value_out_of_range");
      db.journal.push({ ...base, measureCode: measure.code, value: v, note: p.note?.trim() || undefined });
      break;
    }
  }
  return { status: "confirmed", entityId: base.id, anomaly: anomalyMsg };
}


export const journalHandlers = defineHandlers({
  "journal.record": (db, ctx, role, op, p) => recordJournal(db, ctx, role!, op, p),
});
