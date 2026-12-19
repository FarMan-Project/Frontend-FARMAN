// Stock d'une agence : réceptions d'intrants (Kernel /api/stock).
import { validateReceiptCost } from "@/lib/domain/rules";
import { uid } from "../util";
import { refuse, audit, applyMovement, defineHandlers } from "../core";

export const stockHandlers = defineHandlers({
  "receipt.create": (db, ctx, _r, _o, p) => {
    const item = db.items.find((i) => i.id === p.itemId && i.organizationId === ctx.organizationId && !i.archived);
    if (!item) refuse("item_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    const err = validateReceiptCost(p.unitCost, p.donation, p.donationReason);
    if (err) refuse(err);
    if (!db.suppliers.some((s) => s.id === p.supplierId && s.organizationId === ctx.organizationId)) refuse("supplier_required");
    if (item!.category === "veterinary" && (!p.manufacturerLot || !p.expiry)) refuse("lot_and_expiry_required");
    const id = uid("rcp");
    const now = new Date().toISOString();
    db.receipts.push({ id, organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, itemId: item!.id, quantity: p.quantity, unitCost: p.unitCost ?? 0, supplierId: p.supplierId, donation: p.donation, donationReason: p.donationReason, manufacturerLot: p.manufacturerLot, expiry: p.expiry, activityDate: p.activityDate, createdAt: now, createdBy: ctx.userId! });
    applyMovement(db, { organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, itemId: item!.id, type: "receipt", quantity: p.quantity, unitCost: p.unitCost ?? 0, sourceId: id, activityDate: p.activityDate, createdAt: now, createdBy: ctx.userId! });
    if (p.manufacturerLot && p.expiry) {
      db.stockLots.push({ id: uid("slt"), organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, itemId: item!.id, receiptId: id, manufacturerLot: p.manufacturerLot, expiry: p.expiry, remaining: p.quantity });
    }
    audit(db, ctx, "receipt.create", `${item!.name} ${p.quantity}`);
    return { status: "confirmed", entityId: id };
  },
});
