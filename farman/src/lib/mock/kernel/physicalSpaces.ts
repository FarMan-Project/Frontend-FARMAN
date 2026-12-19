// Espaces physiques d'une agence : arbre de regroupements et d'enclos (Kernel …/agencies/{agencyId}/physical-spaces).
import type { Pen, PhysicalSpace, SpaceGroup } from "@/lib/domain/types";
import { penOccupancy } from "@/lib/domain/rules";
import { descendantsOf, findSpace, isGroup, isPen, profileIdOf } from "@/lib/domain/spaces";
import { uid } from "../util";
import { Refusal, refuse, audit, defineHandlers, nextSeq, requireActiveAgency, scopeAgencyIds } from "../core";

export const physicalSpacesHandlers = defineHandlers({
  /**
   * Crée ou modifie un espace (D12 : le business owner partout, le responsable dans ses agences).
   * Un enfant prend l'agence de son parent ; seuls les regroupements ont des enfants ; pas de cycle.
   */
  "space.save": (db, ctx, role, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    const parent = p.parentSpaceId ? findSpace(db, p.parentSpaceId) : undefined;
    if (p.parentSpaceId && (!parent || parent.organizationId !== ctx.organizationId)) refuse("not_found");
    if (parent && !isGroup(parent)) refuse("parent_not_group");
    const existing = p.id ? db.spaces.find((x) => x.id === p.id && x.organizationId === ctx.organizationId) : undefined;
    if (p.id && !existing) refuse("not_found");
    const agencyId = parent?.agencyId ?? existing?.agencyId ?? p.agencyId ?? ctx.agencyId;
    const agency = db.agencies.find((a) => a.id === agencyId && a.organizationId === ctx.organizationId);
    if (!agency) return refuse("agency_required");
    if (existing && existing.agencyId !== agency.id) refuse("space_other_agency"); // on ne déplace pas un espace d'une agence à l'autre
    if (role === "agency_manager" && !scopeAgencyIds(db, ctx.userId!, ctx.organizationId!).includes(agency.id)) refuse("forbidden");
    requireActiveAgency(db, agency.id);
    if (p.spaceType === "pen" && agency.agencyType === "depot") refuse("depot_no_pens"); // un dépôt n'élève pas (D10)
    if (existing && existing.spaceType !== p.spaceType) refuse("space_type_locked");
    if (existing && parent && (parent.id === existing.id || descendantsOf(db, existing.id).some((d) => d.id === parent.id))) refuse("space_cycle");
    if (p.spaceType === "line" && !p.profileId) refuse("profile_required");
    if (p.profileId && !db.profiles.some((x) => x.id === p.profileId && x.organizationId === ctx.organizationId)) refuse("invalid_profile");
    const levelNumber = parent ? parent.levelNumber + 1 : 0;
    const base = { parentSpaceId: parent?.id, name: p.name.trim(), description: p.description, profileId: p.profileId, levelNumber };

    if (existing) {
      if (p.active === false && existing.active) {
        const ids = new Set([existing.id, ...descendantsOf(db, existing.id).map((d) => d.id)]);
        if (db.batches.some((b) => b.state !== "closed" && ids.has(b.penId))) refuse("space_has_active_batch");
      }
      if (isPen(existing)) {
        const q = p.pen;
        if (!q || !(q.capacity > 0)) return refuse("capacity_positive");
        if (q.version !== undefined && existing.version !== q.version) throw new Refusal("version_conflict", "conflict", existing.version);
        if (q.capacity < penOccupancy(existing, db.batches)) refuse("capacity_below_occupancy");
        if (q.state !== existing.state && (!q.reason || !q.reason.trim())) refuse("reason_required");
        Object.assign(existing, base, { type: q.type, capacity: q.capacity, unit: q.unit, equipment: q.equipment, state: q.state, active: p.active ?? existing.active });
        existing.version++;
      } else {
        Object.assign(existing, base, { active: p.active ?? existing.active });
      }
      if (!profileIdOf(db, existing) && isPen(existing)) refuse("profile_required");
      // Les lots en cours gardent leur profil : on ne rattache pas leur enclos à un autre profil.
      const pens = [existing, ...descendantsOf(db, existing.id)].filter(isPen);
      if (pens.some((pen) => db.batches.some((b) => b.penId === pen.id && b.state !== "closed" && b.profileId !== profileIdOf(db, pen)))) refuse("space_profile_in_use");
      // Profondeur des descendants après un déplacement.
      for (const d of descendantsOf(db, existing.id)) d.levelNumber = (findSpace(db, d.parentSpaceId)?.levelNumber ?? 0) + 1;
      audit(db, ctx, "space.update", existing.name);
      return { status: "confirmed", entityId: existing.id };
    }

    const common = { id: uid("spc"), organizationId: ctx.organizationId!, agencyId: agency.id, code: `${agency.code}-E${String(nextSeq(db, `space:${ctx.organizationId}`)).padStart(3, "0")}`, active: true, ...base };
    let space: PhysicalSpace;
    if (p.spaceType === "pen") {
      const q = p.pen;
      if (!q || !(q.capacity > 0)) return refuse("capacity_positive");
      space = { ...common, spaceType: "pen", type: q.type, capacity: q.capacity, unit: q.unit, equipment: q.equipment, state: "active", version: 1 } satisfies Pen;
      if (!profileIdOf(db, space)) refuse("profile_required");
    } else {
      space = { ...common, spaceType: p.spaceType, capacity: 0 } satisfies SpaceGroup;
    }
    db.spaces.push(space);
    audit(db, ctx, "space.create", space.name);
    return { status: "confirmed", entityId: space.id };
  },
});
