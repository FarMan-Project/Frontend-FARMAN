// Espaces physiques d'une agence : lignes et enclos (Kernel …/agencies/{agencyId}/physical-spaces).
import { penOccupancy } from "@/lib/domain/rules";
import { uid } from "../util";
import { Refusal, refuse, audit, defineHandlers } from "../core";

export const physicalSpacesHandlers = defineHandlers({
  "line.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const l = db.lines.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!l) refuse("not_found");
      if (p.archived && db.batches.some((b) => b.state !== "closed" && db.pens.some((pp) => pp.id === b.penId && pp.lineId === l!.id)))
        refuse("line_has_active_batch");
      Object.assign(l!, { name: p.name, vocation: p.vocation, description: p.description, archived: !!p.archived });
      audit(db, ctx, "line.update", p.name);
      return { status: "confirmed", entityId: l!.id };
    }
    const id = uid("ln");
    db.lines.push({ id, organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, name: p.name.trim(), vocation: p.vocation, description: p.description, archived: false });
    audit(db, ctx, "line.create", p.name);
    return { status: "confirmed", entityId: id };
  },
  "pen.save": (db, ctx, _r, _o, p) => {
    const line = db.lines.find((l) => l.id === p.lineId && l.organizationId === ctx.organizationId);
    if (!line) refuse("line_required");
    if (!(p.capacity > 0)) refuse("capacity_positive");
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const pen = db.pens.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!pen) refuse("not_found");
      if (p.version !== undefined && pen!.version !== p.version) throw new Refusal("version_conflict", "conflict", pen!.version);
      if (p.capacity < penOccupancy(pen!, db.batches)) refuse("capacity_below_occupancy");
      if (p.state !== pen!.state && (!p.reason || !p.reason.trim())) refuse("reason_required");
      Object.assign(pen!, { lineId: p.lineId, name: p.name, type: p.type, capacity: p.capacity, unit: p.unit, equipment: p.equipment, state: p.state });
      pen!.version++;
      audit(db, ctx, "pen.update", p.name);
      return { status: "confirmed", entityId: pen!.id };
    }
    const id = uid("pen");
    db.pens.push({ id, organizationId: ctx.organizationId!, agencyId: line!.agencyId, lineId: p.lineId, name: p.name.trim(), type: p.type, capacity: p.capacity, unit: p.unit, equipment: p.equipment, state: "active", version: 1 });
    audit(db, ctx, "pen.create", p.name);
    return { status: "confirmed", entityId: id };
  },
});
