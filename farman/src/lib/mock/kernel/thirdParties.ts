// Tiers commerciaux : fournisseurs et clients (Kernel /api/suppliers, /api/customers).
import { uid } from "../util";
import { refuse, defineHandlers } from "../core";

export const thirdPartiesHandlers = defineHandlers({
  "supplier.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const s = db.suppliers.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!s) refuse("not_found");
      Object.assign(s!, { name: p.name.trim(), contact: p.contact, city: p.city, archived: !!p.archived });
      return { status: "confirmed", entityId: s!.id };
    }
    const id = uid("sup");
    db.suppliers.push({ id, organizationId: ctx.organizationId!, name: p.name.trim(), contact: p.contact, city: p.city, archived: false });
    return { status: "confirmed", entityId: id };
  },
  "customer.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const c = db.customers.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!c) refuse("not_found");
      Object.assign(c!, p);
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cus");
    db.customers.push({ id, organizationId: ctx.organizationId!, name: p.name.trim(), contact: p.contact, city: p.city });
    return { status: "confirmed", entityId: id };
  },
});
