// Agences d'une organisation (Kernel /api/organizations/{organizationId}/agencies et …/suspend, activate, close).
import type { Agency, AgencyStatus, DB } from "@/lib/domain/types";
import { findCity } from "@/lib/geo/localities";
import { pensOf } from "@/lib/domain/spaces";
import { todayISO } from "@/lib/format";
import { pushNotification } from "../alerts";
import { uid } from "../util";
import { refuse, audit, defineHandlers, managersOfAgency, type Ctx } from "../core";

const NOTICE: Record<"suspend" | "activate" | "close", { fr: string; en: string; severity: "info" | "critical" }> = {
  suspend: { fr: "Votre agence est suspendue", en: "Your agency has been suspended", severity: "critical" },
  activate: { fr: "Votre agence est réactivée", en: "Your agency has been reactivated", severity: "info" },
  close: { fr: "Votre agence est fermée", en: "Your agency has been closed", severity: "critical" },
};

/** Transitions d'une agence : même vocabulaire que la gouvernance des organisations. */
const AGENCY_TRANSITIONS: Record<"suspend" | "activate" | "close", { from: AgencyStatus[]; to: AgencyStatus; reasonRequired: boolean }> = {
  suspend: { from: ["active"], to: "suspended", reasonRequired: true },
  activate: { from: ["suspended"], to: "active", reasonRequired: false },
  close: { from: ["active", "suspended"], to: "closed", reasonRequired: true },
};

function requireAgency(db: DB, ctx: Ctx, agencyId: string): Agency {
  const a = db.agencies.find((x) => x.id === agencyId && x.organizationId === ctx.organizationId);
  if (!a) return refuse("not_found");
  return a;
}

const govern = (action: "suspend" | "activate" | "close") => (db: DB, ctx: Ctx, _r: unknown, _o: string, p: { agencyId: string; reason: string }) => {
  const a = requireAgency(db, ctx, p.agencyId);
  const rule = AGENCY_TRANSITIONS[action];
  if (a.isHeadquarter && action !== "activate") refuse("headquarters_locked"); // toute organisation garde son siège
  if (!rule.from.includes(a.status)) refuse("transition_invalid");
  if (rule.reasonRequired && p.reason.trim().length < 3) refuse("reason_required");
  if (action === "close") {
    const pens = new Set(pensOf(db).filter((x) => x.agencyId === a.id).map((x) => x.id));
    if (db.batches.some((b) => b.state !== "closed" && (b.agencyId === a.id || pens.has(b.penId)))) refuse("agency_has_active_batch");
    if (db.balances.some((b) => b.agencyId === a.id && b.quantity > 0)) refuse("agency_has_stock");
  }
  const managers = managersOfAgency(db, a.id);
  a.status = rule.to;
  if (action === "close") {
    const today = todayISO();
    db.responsibilities.filter((r) => r.agencyId === a.id && !r.validTo).forEach((r) => (r.validTo = today));
    db.staff.filter((s) => s.agencyId === a.id && (!s.endDate || s.endDate > today)).forEach((s) => (s.endDate = today));
  }
  for (const userId of managers) {
    pushNotification(db, {
      organizationId: a.organizationId,
      userId,
      severity: NOTICE[action].severity,
      title: `${NOTICE[action].fr} : ${a.name}`,
      titleEn: `${NOTICE[action].en}: ${a.name}`,
      body: p.reason.trim() || undefined,
      bodyEn: p.reason.trim() || undefined,
      dedupeKey: `agency:${action}:${a.id}:${uid()}`,
    });
  }
  audit(db, ctx, `agency.${action}`, a.code);
  return { status: "confirmed" as const, entityId: a.id };
};

export const agenciesHandlers = defineHandlers({
  /** Création ou modification (CreateAgencyRequest / UpdateAgencyRequest). */
  "agency.save": (db, ctx, _r, _o, p) => {
    const code = p.code.trim().toUpperCase();
    const city = findCity(p.cityId);
    if (!code || !p.name.trim() || !city) refuse("fields_required");
    if (db.agencies.some((a) => a.organizationId === ctx.organizationId && a.code === code && a.id !== p.id)) refuse("code_taken");
    const lat = p.latitude ?? city!.lat;
    const lng = p.longitude ?? city!.lng;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) refuse("invalid_position");
    const fields = {
      code,
      name: p.name.trim(),
      country: "Cameroun",
      city: city!.name,
      cityId: city!.id,
      latitude: lat,
      longitude: lng,
      phone: p.phone.trim() || undefined,
      whatsapp: p.whatsapp.trim() || undefined,
      agencyType: p.agencyType,
      isPublic: p.isPublic,
    };
    if (p.id) {
      const a = requireAgency(db, ctx, p.id);
      if (a.status === "closed") refuse("agency_inactive");
      // Un dépôt n'a pas d'élevage (D10) : on ne transforme pas en dépôt un site qui a des enclos.
      if (p.agencyType === "depot" && pensOf(db).some((x) => x.agencyId === a.id)) refuse("depot_has_pens");
      Object.assign(a, fields);
      audit(db, ctx, "agency.update", code);
      return { status: "confirmed", entityId: a.id };
    }
    const agency: Agency = { id: uid("agc"), organizationId: ctx.organizationId!, ...fields, isHeadquarter: false, status: "active", createdAt: new Date().toISOString() };
    db.agencies.push(agency);
    for (const product of ["eggs_standard", "eggs_downgraded", "chicks", "broilers", "culled_hens"] as const)
      db.outputStock.push({ organizationId: agency.organizationId, agencyId: agency.id, product, available: 0, blocked: 0 });
    audit(db, ctx, "agency.create", code);
    return { status: "confirmed", entityId: agency.id };
  },
  "agency.suspend": govern("suspend"),
  "agency.activate": govern("activate"),
  "agency.close": govern("close"),
});
