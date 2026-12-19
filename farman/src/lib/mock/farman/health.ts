// Actes sanitaires (FarMan, /farman-api/health-acts).
import { uid } from "../util";
import { refuse, anomaly, applyMovement, batchEvent, requireBatchInScope, withinWindow, defineHandlers } from "../core";

export const healthHandlers = defineHandlers({
  "health.act": (db, ctx, role, op, p) => {
    const batch = requireBatchInScope(db, ctx, role!, p.batchId);
    withinWindow(db, ctx.organizationId!, p.activityDate);
    if (!(p.dose > 0)) refuse("invalid_quantity");
    const id = uid("act");
    const lot = p.stockLotId ? db.stockLots.find((l) => l.id === p.stockLotId) : undefined;
    const mv = applyMovement(db, {
      organizationId: ctx.organizationId!,
      agencyId: batch.agencyId,
      itemId: p.itemId,
      type: "consumption",
      quantity: -p.dose,
      batchId: batch.id,
      penId: batch.penId,
      sourceId: id,
      activityDate: p.activityDate,
      createdAt: new Date().toISOString(),
      createdBy: ctx.userId!,
    });
    let anomalyMsg: string | undefined;
    if (lot) lot.remaining -= p.dose;
    if (mv.balanceAfter < 0) {
      anomalyMsg = "insufficient_stock";
      anomaly(db, ctx.organizationId!, op, "insufficient_stock", `Produit vétérinaire insuffisant pour ${batch.code}`);
    }
    if (lot && lot.expiry < p.activityDate) {
      anomalyMsg = "expired_product";
      anomaly(db, ctx.organizationId!, op, "expired_product", `Produit périmé (${lot.manufacturerLot}) utilisé sur ${batch.code}`);
    }
    db.healthActs.push({
      id,
      organizationId: ctx.organizationId!,
      operationId: op,
      batchId: batch.id,
      dueId: p.dueId,
      itemId: p.itemId,
      stockLotId: p.stockLotId,
      dose: p.dose,
      activityDate: p.activityDate,
      note: p.note,
      author: ctx.userId!,
      recordedAt: new Date().toISOString(),
    });
    if (p.dueId) {
      const due = db.healthDues.find((d) => d.id === p.dueId);
      if (due) {
        due.status = "done";
        due.actId = id;
      }
    }
    batchEvent(db, ctx, batch.id, "health_act", db.items.find((i) => i.id === p.itemId)?.name ?? "");
    return { status: "confirmed", entityId: id, anomaly: anomalyMsg };
  },
});
