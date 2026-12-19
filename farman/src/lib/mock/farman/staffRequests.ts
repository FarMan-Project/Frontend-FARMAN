// Demandes de personnel : une demande du responsable, puis une décision du business owner (3.6).
// Même forme que les demandes du Kernel (…/delegation/change-requests puis …/{requestId}/decision), simulée sous /farman-api.
import type { DB, StaffRequest } from "@/lib/domain/types";
import { ownersOf, pushNotification } from "../alerts";
import { uid } from "../util";
import { refuse, audit, defineHandlers, scopeAgencyIds, type Ctx } from "../core";

function requirePending(db: DB, ctx: Ctx, requestId: string): StaffRequest {
  const r = db.staffRequests.find((x) => x.id === requestId && x.organizationId === ctx.organizationId);
  if (!r) return refuse("not_found");
  if (r.status !== "pending") refuse("request_decided"); // une décision ne s'applique qu'une fois
  return r;
}

function notifyRequester(db: DB, r: StaffRequest, accepted: boolean) {
  const agency = db.agencies.find((a) => a.id === r.agencyId)?.name ?? "";
  pushNotification(db, {
    organizationId: r.organizationId,
    userId: r.requestedBy,
    severity: accepted ? "info" : "warning",
    title: accepted ? `Demande de personnel acceptée · ${agency}` : `Demande de personnel refusée · ${agency}`,
    titleEn: accepted ? `Staff request accepted · ${agency}` : `Staff request rejected · ${agency}`,
    body: accepted ? `${r.staffIds.length} × ${r.jobTitle}` : r.decisionReason,
    bodyEn: accepted ? `${r.staffIds.length} × ${r.jobTitle}` : r.decisionReason,
    href: "/agence/personnel",
    dedupeKey: `staff-request:${r.id}:${r.status}`,
  });
}

export const staffRequestsHandlers = defineHandlers({
  "staffRequest.create": (db, ctx, role, _o, p) => {
    const agency = db.agencies.find((a) => a.id === p.agencyId && a.organizationId === ctx.organizationId && a.status === "active");
    if (!agency) return refuse("agency_inactive");
    if (role === "agency_manager" && !scopeAgencyIds(db, ctx.userId!, ctx.organizationId!).includes(agency.id)) refuse("forbidden");
    if (!Number.isInteger(p.count) || p.count < 1 || !p.jobTitle.trim()) refuse("fields_required");
    if (!p.startDate || (p.endDate && p.endDate < p.startDate)) refuse("invalid_period");
    if (p.reason.trim().length < 3) refuse("reason_required");
    const r: StaffRequest = {
      id: uid("srq"),
      organizationId: ctx.organizationId!,
      agencyId: agency.id,
      requestedBy: ctx.userId!,
      count: p.count,
      jobTitle: p.jobTitle.trim(),
      startDate: p.startDate,
      endDate: p.endDate || undefined,
      reason: p.reason.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
      staffIds: [],
    };
    db.staffRequests.push(r);
    for (const userId of ownersOf(db, r.organizationId)) {
      pushNotification(db, {
        organizationId: r.organizationId,
        userId,
        severity: "info",
        title: `Demande de personnel · ${agency.name}`,
        titleEn: `Staff request · ${agency.name}`,
        body: `${r.count} × ${r.jobTitle}`,
        bodyEn: `${r.count} × ${r.jobTitle}`,
        href: "/proprietaire/personnel?onglet=demandes",
        dedupeKey: `staff-request:${r.id}:new`,
      });
    }
    audit(db, ctx, "staffRequest.create", `${agency.code} · ${r.count} × ${r.jobTitle}`);
    return { status: "confirmed", entityId: r.id };
  },
  /** Acceptation : les personnes choisies sont affectées à l'agence pour la période demandée. */
  "staffRequest.accept": (db, ctx, _r, _o, p) => {
    const r = requirePending(db, ctx, p.requestId);
    const ids = Array.from(new Set(p.staffIds));
    if (ids.length === 0 || ids.length > r.count) refuse("invalid_staff_count");
    const people = ids.map((id) => db.staff.find((s) => s.id === id && s.organizationId === ctx.organizationId && s.active));
    if (people.some((s) => !s)) refuse("staff_inactive");
    if (!db.agencies.some((a) => a.id === r.agencyId && a.status === "active")) refuse("agency_inactive");
    for (const s of people) Object.assign(s!, { agencyId: r.agencyId, startDate: r.startDate, endDate: r.endDate });
    Object.assign(r, { status: "accepted", staffIds: ids, decidedBy: ctx.userId!, decidedAt: new Date().toISOString() });
    notifyRequester(db, r, true);
    audit(db, ctx, "staffRequest.accept", r.id);
    return { status: "confirmed", entityId: r.id };
  },
  "staffRequest.reject": (db, ctx, _r, _o, p) => {
    const r = requirePending(db, ctx, p.requestId);
    if (p.reason.trim().length < 3) refuse("reason_required");
    Object.assign(r, { status: "rejected", decisionReason: p.reason.trim(), decidedBy: ctx.userId!, decidedAt: new Date().toISOString() });
    notifyRequester(db, r, false);
    audit(db, ctx, "staffRequest.reject", r.id);
    return { status: "confirmed", entityId: r.id };
  },
});
