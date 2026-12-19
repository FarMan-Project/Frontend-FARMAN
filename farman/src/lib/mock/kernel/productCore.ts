// Catalogue d'articles et unités (Kernel /api/product-core).
import { uid } from "../util";
import { refuse, defineHandlers } from "../core";

export const productCoreHandlers = defineHandlers({
  "item.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (db.items.some((i) => i.organizationId === ctx.organizationId && i.id !== p.id && i.name.toLowerCase() === p.name.trim().toLowerCase() && !i.archived))
      refuse("duplicate");
    if (p.alertThreshold < 0) refuse("invalid_threshold");
    if (p.id) {
      const it = db.items.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!it) refuse("not_found");
      Object.assign(it!, { name: p.name.trim(), category: p.category, unit: p.unit, alertThreshold: p.alertThreshold, archived: !!p.archived });
      return { status: "confirmed", entityId: it!.id };
    }
    const id = uid("itm");
    db.items.push({ id, organizationId: ctx.organizationId!, name: p.name.trim(), category: p.category, unit: p.unit, alertThreshold: p.alertThreshold, archived: false });
    db.balances.push({ organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, itemId: id, quantity: 0, cmp: 0 });
    return { status: "confirmed", entityId: id };
  },
  "unit.save": (db, ctx, _r, _o, p) => {
    if (!p.code.trim() || !(p.toBase > 0)) refuse("invalid_unit");
    if (db.units.some((u) => u.organizationId === ctx.organizationId && u.code === p.code)) refuse("duplicate");
    const id = uid("unt");
    db.units.push({ id, organizationId: ctx.organizationId!, ...p });
    return { status: "confirmed", entityId: id };
  },
});
