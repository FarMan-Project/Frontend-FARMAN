// Référentiels d'élevage : catégories, races, causes de perte (FarMan).
import { uid } from "../util";
import { refuse, defineHandlers } from "../core";
import { requireProfile } from "./profiles";

export const referentialsHandlers = defineHandlers({
  "category.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.minAgeDays < 0 || p.maxAgeDays < p.minAgeDays) refuse("invalid_range");
    requireProfile(db, ctx, p.profileId);
    if (p.id) {
      const c = db.categories.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!c) refuse("not_found");
      // Versioned: archive the old version, create a new one (history preserved).
      if (!p.archived) {
        c!.archived = true;
        const id = uid("cat");
        db.categories.push({ ...c!, ...p, id, version: c!.version + 1, archived: false });
        return { status: "confirmed", entityId: id };
      }
      c!.archived = true;
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cat");
    db.categories.push({ id, organizationId: ctx.organizationId!, name: p.name, profileId: p.profileId, minAgeDays: p.minAgeDays, maxAgeDays: p.maxAgeDays, minWeightG: p.minWeightG, maxWeightG: p.maxWeightG, version: 1, archived: false });
    return { status: "confirmed", entityId: id };
  },
  "breed.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    requireProfile(db, ctx, p.profileId);
    if (p.id) {
      const b = db.breeds.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!b) refuse("not_found");
      Object.assign(b!, { name: p.name, profileId: p.profileId, archived: !!p.archived });
      return { status: "confirmed", entityId: b!.id };
    }
    const id = uid("brd");
    db.breeds.push({ id, organizationId: ctx.organizationId!, name: p.name, profileId: p.profileId, archived: false });
    return { status: "confirmed", entityId: id };
  },
  "cause.save": (db, ctx, _r, _o, p) => {
    if (!p.label.trim() || p.appliesTo.length === 0) refuse("invalid_cause");
    if (p.id) {
      const c = db.lossCauses.find((x) => x.id === p.id && x.organizationId === ctx.organizationId);
      if (!c) refuse("not_found");
      Object.assign(c!, { label: p.label, appliesTo: p.appliesTo, archived: !!p.archived });
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cau");
    db.lossCauses.push({ id, organizationId: ctx.organizationId!, label: p.label, appliesTo: p.appliesTo, archived: false });
    return { status: "confirmed", entityId: id };
  },
});
