// Ventes (Kernel /api/sales/orders), y compris les ventes prélevées sur un lot.
import { uid } from "../util";
import { refuse, audit, outputRow, batchEvent, moveHeadcount, defineHandlers } from "../core";

export const salesHandlers = defineHandlers({
  "sale.create": (db, ctx, _r, op, p) => {
    if (!db.customers.some((c) => c.id === p.customerId && c.organizationId === ctx.organizationId)) refuse("customer_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    if (!(p.unitPrice > 0)) refuse("price_required");
    let agencyId = ctx.agencyId!;
    const saleId = uid("sal");
    if (p.source === "batch") {
      const b = db.batches.find((x) => x.id === p.batchId && x.organizationId === ctx.organizationId);
      if (!b) refuse("not_found");
      if (b!.state === "closed") refuse("already_closed");
      agencyId = b!.agencyId;
      if (p.quantity > b!.currentCount) refuse("insufficient_stock");
      moveHeadcount(db, ctx, b!, "sale", -p.quantity, { activityDate: p.activityDate, sourceId: saleId }); // D-08 : pas d'entrée fictive en stock de sortie
      batchEvent(db, ctx, b!.id, "sale", `${p.quantity}`);
    } else {
      const row = outputRow(db, ctx.organizationId!, agencyId, p.product);
      if (p.quantity > row.available) refuse("insufficient_stock");
      row.available -= p.quantity;
    }
    const id = saleId;
    db.sales.push({ id, organizationId: ctx.organizationId!, agencyId, operationId: op, customerId: p.customerId, source: p.source, product: p.product, batchId: p.batchId, quantity: p.quantity, unitPrice: p.unitPrice, total: p.quantity * p.unitPrice, activityDate: p.activityDate, createdAt: new Date().toISOString(), createdBy: ctx.userId! });
    audit(db, ctx, "sale.create", `${p.product} ${p.quantity}`);
    return { status: "confirmed", entityId: id };
  },
});
