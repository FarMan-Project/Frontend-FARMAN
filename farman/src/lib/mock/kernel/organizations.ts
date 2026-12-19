// Organisations (Kernel /api/organizations) : réglages, création par la plateforme, statut.
import type { Organization } from "@/lib/domain/types";
import { uid } from "../util";
import { refuse, createHeadquarters, audit, nextSeq, defaultSettings, defineHandlers } from "../core";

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
  "organization.provision": (db, ctx, _r, _o, p) => {
    const dup = db.organizations.find((f) => f.requestId === p.requestId);
    if (dup) return { status: "confirmed", entityId: dup.id, message: "duplicate" };
    if (!p.name.trim() || !p.ownerContact.trim()) refuse("fields_required");
    const id = uid("org");
    const seq = nextSeq(db, "organization");
    const code = `FM-${String(seq + 10).padStart(3, "0")}`;
    const failed = !!p.simulateInviteFailure;
    const organization: Organization = {
      id,
      code,
      name: p.name.trim(),
      organisation: p.organisation.trim(),
      country: p.country,
      city: p.city,
      currency: "XAF",
      language: p.language,
      status: "pending_owner",
      ownerContact: p.ownerContact.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
      settings: defaultSettings(),
      requestId: p.requestId,
    };
    db.organizations.push(organization);
    createHeadquarters(db, organization);
    let token: string | undefined;
    if (!failed) {
      token = `inv-${uid().slice(0, 8)}`;
      db.invitations.push({ token, organizationId: id, role: "business_owner", contact: p.ownerContact.trim().toLowerCase(), state: "pending", createdAt: new Date().toISOString(), invitedBy: ctx.userId! });
    }
    audit(db, ctx, "organization.provision", code);
    return { status: "confirmed", entityId: id, message: failed ? "invite_failed" : token };
  },
  "organization.setStatus": (db, ctx, _r, _o, p) => {
    const f = db.organizations.find((x) => x.id === p.organizationId);
    if (!f) refuse("not_found");
    if (!p.reason.trim()) refuse("reason_required");
    if (f!.status === "pending_owner") refuse("organization_pending");
    if (f!.status === p.to) return { status: "confirmed", entityId: f!.id };
    db.organizationStatusChanges.push({ id: uid("fsc"), organizationId: f!.id, from: f!.status, to: p.to, reason: p.reason, at: new Date().toISOString(), by: ctx.userId! });
    f!.status = p.to; // suspension ≠ deletion
    audit(db, ctx, `organization.${p.to}`, f!.code);
    return { status: "confirmed", entityId: f!.id };
  },
});
