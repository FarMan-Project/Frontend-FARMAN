// Organisations (Kernel /api/organizations) : réglages, nouvelle soumission, décisions de la plateforme.
import type { DB, Organization } from "@/lib/domain/types";
import { DEFAULT_ACTIVITY_TYPES } from "@/lib/domain/activityTypes";
import { TRANSITIONS, type OrganizationAction, type OrganizationDecision } from "@/lib/domain/organizationLifecycle";
import { findCity } from "@/lib/geo/localities";
import type { OrganizationDecisionPayload, OrganizationRequest } from "../commands";
import { ownersOf, pushNotification } from "../alerts";
import { uid } from "../util";
import { refuse, audit, defineHandlers, type Ctx } from "../core";

/** Champs de la demande, vérifiés et normalisés (inscription et nouvelle soumission). */
export function requestFields(p: OrganizationRequest) {
  const name = p.organizationName.trim();
  const city = findCity(p.cityId);
  if (!name || !city || !DEFAULT_ACTIVITY_TYPES.some((t) => t.code === p.activityTypeCode && !t.archived)) refuse("fields_required");
  return { name, longName: p.longName.trim() || name, activityTypeCode: p.activityTypeCode, country: "Cameroun", city: city!.name, cityId: city!.id };
}

/** Ajoute une ligne à l'historique du cycle de vie et applique le nouveau statut. */
export function recordLifecycle(db: DB, org: Organization, action: OrganizationAction, by: string, reason: string, at = new Date().toISOString()) {
  const to = action === "submit" ? "pending" : TRANSITIONS[action].to;
  const change = { id: uid("osc"), organizationId: org.id, action, from: action === "submit" ? null : org.status, to, reason: reason.trim(), at, by };
  db.organizationStatusChanges.push(change);
  org.status = to;
  return change;
}

/** Texte des notifications envoyées au business owner, en FR et en EN ; le motif est toujours joint (2.7). */
const DECISION_NOTICE: Record<OrganizationDecision, { fr: string; en: string; severity: "info" | "warning" | "critical"; href: string }> = {
  approve: { fr: "Votre organisation est validée", en: "Your organization has been approved", severity: "info", href: "/organisation" },
  reject: { fr: "Votre demande d’organisation est refusée", en: "Your organization request was rejected", severity: "warning", href: "/demande" },
  suspend: { fr: "Votre organisation est suspendue", en: "Your organization has been suspended", severity: "critical", href: "/acces-suspendu" },
  reopen: { fr: "Votre organisation est réactivée", en: "Your organization has been reactivated", severity: "info", href: "/organisation" },
  close: { fr: "Votre organisation est fermée", en: "Your organization has been closed", severity: "critical", href: "/acces-suspendu" },
};

/** Prévient les super-administrateurs qu'une demande attend une décision. */
export function notifyPlatform(db: DB, org: Organization, changeId: string, again: boolean) {
  for (const admin of db.users.filter((u) => u.platformRole === "superadmin")) {
    pushNotification(db, {
      userId: admin.id,
      severity: "info",
      title: again ? `Nouvelle soumission : ${org.name}` : `Nouvelle demande d’organisation : ${org.name}`,
      titleEn: again ? `Resubmitted: ${org.name}` : `New organization request: ${org.name}`,
      body: `${org.code} · ${org.city}`,
      bodyEn: `${org.code} · ${org.city}`,
      href: `/admin/organisations/${org.id}`,
      dedupeKey: `org-request:${changeId}`,
    });
  }
}

const decide =
  (action: OrganizationDecision) =>
  (db: DB, ctx: Ctx, _r: unknown, _o: string, p: OrganizationDecisionPayload) => {
    const org = db.organizations.find((x) => x.id === p.organizationId);
    if (!org) return refuse("not_found");
    const rule = TRANSITIONS[action];
    if (!rule.from.includes(org.status)) refuse("transition_invalid"); // R5 : revérifié au moment de valider
    if (rule.reasonRequired && p.reason.trim().length < 3) refuse("reason_required");
    const change = recordLifecycle(db, org, action, ctx.userId!, p.reason);
    if (action === "close") db.invitations.filter((i) => i.organizationId === org.id && i.state === "pending").forEach((i) => (i.state = "expired"));
    const notice = DECISION_NOTICE[action];
    for (const userId of ownersOf(db, org.id)) {
      pushNotification(db, {
        organizationId: org.id,
        userId,
        severity: notice.severity,
        title: notice.fr,
        titleEn: notice.en,
        body: change.reason || undefined,
        bodyEn: change.reason || undefined,
        href: notice.href,
        dedupeKey: `org-decision:${change.id}`,
      });
    }
    audit(db, ctx, `organization.${action}`, org.code);
    return { status: "confirmed" as const, entityId: org.id };
  };

export const organizationsHandlers = defineHandlers({
  "organization.settings": (db, ctx, _r, _o, p) => {
    const f = db.organizations.find((x) => x.id === ctx.organizationId)!;
    if (!p.name.trim()) refuse("name_required");
    const s = p.settings;
    if (s.lossThresholdPct <= 0 || s.lateEntryDays < 1 || s.retroWindowDays < 0 || s.mortalityAlertPct <= 0) refuse("invalid_settings");
    f.name = p.name.trim();
    f.language = p.language;
    f.settings = { ...s };
    audit(db, ctx, "organization.settings", f.name);
    return { status: "confirmed", entityId: f.id };
  },
  "organization.resubmit": (db, ctx, _r, _o, p) => {
    const org = db.organizations.find((x) => x.id === ctx.organizationId)!;
    if (!TRANSITIONS.resubmit.from.includes(org.status)) refuse("transition_invalid");
    Object.assign(org, requestFields(p));
    const change = recordLifecycle(db, org, "resubmit", ctx.userId!, p.note);
    notifyPlatform(db, org, change.id, true);
    audit(db, ctx, "organization.resubmit", org.code);
    return { status: "confirmed", entityId: org.id };
  },
  "organization.approve": decide("approve"),
  "organization.reject": decide("reject"),
  "organization.suspend": decide("suspend"),
  "organization.reopen": decide("reopen"),
  "organization.close": decide("close"),
});
