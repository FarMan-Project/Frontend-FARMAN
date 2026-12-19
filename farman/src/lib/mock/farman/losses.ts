// Pertes d'animaux, d'œufs et d'intrants (FarMan, /farman-api/losses).
import { ownersOf, pushNotification } from "../alerts";
import { uid } from "../util";
import { refuse, applyMovement, outputRow, batchEvent, moveHeadcount, requireBatchInScope, withinWindow, defineHandlers } from "../core";

export const lossesHandlers = defineHandlers({
  "loss.declare": (db, ctx, role, op, p) => {
    if (!p.causeId) refuse("cause_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    withinWindow(db, ctx.organizationId!, p.activityDate);
    const organization = db.organizations.find((f) => f.id === ctx.organizationId)!;
    const id = uid("los");
    let valued = 0;
    let needsConfirm = false;
    if (p.lossType === "birds" || p.lossType === "theft" || p.lossType === "eggs_broken") {
      const batch = requireBatchInScope(db, ctx, role!, p.batchId ?? "");
      if (p.lossType !== "eggs_broken") {
        if (p.quantity > batch.currentCount) refuse("exceeds_headcount");
        needsConfirm = (p.quantity / Math.max(1, batch.currentCount)) * 100 > organization.settings.lossThresholdPct;
        moveHeadcount(db, ctx, batch, p.lossType === "theft" ? "theft" : "loss", -p.quantity, { activityDate: p.activityDate, sourceId: id, note: p.note });
        valued = p.quantity * ((batch.purchaseCost ?? 0) / Math.max(1, batch.initialCount));
        batchEvent(db, ctx, batch.id, "loss", `${p.quantity}`);
      } else {
        const row = outputRow(db, ctx.organizationId!, batch.agencyId, "eggs_standard");
        row.available = Math.max(0, row.available - p.quantity);
        valued = p.quantity * 75;
      }
    } else {
      if (!p.itemId) refuse("item_required");
      const mv = applyMovement(db, {
        organizationId: ctx.organizationId!,
        agencyId: ctx.agencyId!,
        itemId: p.itemId!,
        type: "adjustment",
        quantity: -p.quantity,
        sourceId: id,
        activityDate: p.activityDate,
        createdAt: new Date().toISOString(),
        createdBy: ctx.userId!,
      });
      valued = p.quantity * mv.unitCost;
    }
    db.losses.push({
      id,
      organizationId: ctx.organizationId!,
      operationId: op,
      type: p.lossType,
      quantity: p.quantity,
      batchId: p.batchId,
      itemId: p.itemId,
      causeId: p.causeId,
      note: p.note,
      needsOwnerConfirmation: needsConfirm,
      status: needsConfirm ? "awaiting_confirmation" : "recorded",
      valuedAmount: valued,
      activityDate: p.activityDate,
      author: ctx.userId!,
      recordedAt: new Date().toISOString(),
    });
    if (needsConfirm) {
      for (const o of ownersOf(db, ctx.organizationId!)) {
        pushNotification(db, {
          organizationId: ctx.organizationId!,
          userId: o,
          severity: "critical",
          title: `Perte importante à confirmer (${p.quantity})`,
          titleEn: `Significant loss to confirm (${p.quantity})`,
          href: p.batchId ? `/proprietaire/lots/${p.batchId}` : "/proprietaire/tableau-de-bord",
          dedupeKey: `loss:${id}`,
        });
      }
    }
    return { status: "confirmed", entityId: id };
  },
});
