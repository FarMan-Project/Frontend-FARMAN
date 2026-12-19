// Journal d'élevage quotidien (FarMan, /farman-api/journal-entries).
import type { CommitResult, DB, Role } from "@/lib/domain/types";
import { eggsBalanced } from "@/lib/domain/rules";
import type { JournalPayload } from "../commands";
import { uid } from "../util";
import { refuse, anomaly, applyMovement, addOutput, batchEvent, requireBatchInScope, withinWindow, defineHandlers, type Ctx } from "../core";

function recordJournal(db: DB, ctx: Ctx, role: Role, operationId: string, p: JournalPayload): CommitResult {
  const batch = requireBatchInScope(db, ctx, role, p.batchId);
  withinWindow(db, ctx.organizationId!, p.activityDate);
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
      batch.currentCount -= q;
      batch.version++;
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
  }
  return { status: "confirmed", entityId: base.id, anomaly: anomalyMsg };
}


export const journalHandlers = defineHandlers({
  "journal.record": (db, ctx, role, op, p) => recordJournal(db, ctx, role!, op, p),
});
