// Personnel sans compte (D5), sur le modèle des employés de paie du Kernel (/api/v1/payroll/employees).
import { refuse, audit, defineHandlers } from "../core";
import { uid } from "../util";

export const staffHandlers = defineHandlers({
  "staff.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim() || !p.jobTitle.trim()) refuse("fields_required");
    if (!(p.monthlyCost >= 0)) refuse("invalid_cost");
    if (p.id) {
      const s = db.staff.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!s) return refuse("not_found");
      Object.assign(s, { name: p.name.trim(), jobTitle: p.jobTitle.trim(), monthlyCost: p.monthlyCost, active: p.active ?? s.active });
      audit(db, ctx, "staff.update", s.name);
      return { status: "confirmed", entityId: s.id };
    }
    const id = uid("stf");
    db.staff.push({ id, organizationId: ctx.organizationId!, name: p.name.trim(), jobTitle: p.jobTitle.trim(), monthlyCost: p.monthlyCost, active: true });
    audit(db, ctx, "staff.create", p.name);
    return { status: "confirmed", entityId: id };
  },
  /** Affecte une personne à une agence pour une période ; agencyId null : fin d'affectation. Rejouer ne change rien. */
  "staff.assign": (db, ctx, _r, _o, p) => {
    const s = db.staff.find((x) => x.id === p.staffId && x.organizationId === ctx.organizationId);
    if (!s) return refuse("not_found");
    if (p.agencyId === null) {
      Object.assign(s, { agencyId: undefined, startDate: undefined, endDate: undefined });
      audit(db, ctx, "staff.unassign", s.name);
      return { status: "confirmed", entityId: s.id };
    }
    if (!s.active) refuse("staff_inactive");
    if (!db.agencies.some((a) => a.id === p.agencyId && a.organizationId === ctx.organizationId && a.status === "active")) refuse("agency_inactive");
    if (!p.startDate || (p.endDate && p.endDate < p.startDate)) refuse("invalid_period");
    Object.assign(s, { agencyId: p.agencyId, startDate: p.startDate, endDate: p.endDate || undefined });
    audit(db, ctx, "staff.assign", `${s.name} → ${p.agencyId}`);
    return { status: "confirmed", entityId: s.id };
  },
});
