// Membres et invitations (Kernel /api/employees, responsabilités opérationnelles des agences).
import { addDays, todayISO } from "@/lib/format";
import { uid } from "../util";
import type { DB } from "@/lib/domain/types";
import { refuse, membershipOf, audit, setResponsibility, defineHandlers, type Ctx } from "../core";

/** Les agences d'une invitation ou d'une nomination doivent appartenir à l'organisation et être actives. */
function checkAgencies(db: DB, ctx: Ctx, agencyIds: string[]) {
  for (const id of agencyIds) if (!db.agencies.some((a) => a.id === id && a.organizationId === ctx.organizationId && a.status === "active")) refuse("agency_inactive");
}

export const employeesHandlers = defineHandlers({
  "member.invite": (db, ctx, _r, _o, p) => {
    const contact = p.contact.trim().toLowerCase();
    if (!contact) refuse("contact_required");
    const existing = db.users.find((u) => u.email.toLowerCase() === contact || u.phone === contact);
    if (existing && db.memberships.some((m) => m.userId === existing.id && m.organizationId === ctx.organizationId && m.active)) refuse("already_member");
    const agencyIds = p.role === "agency_manager" ? p.agencyIds : [];
    checkAgencies(db, ctx, agencyIds);
    if (existing) {
      db.memberships.push({ id: uid("mbr"), userId: existing.id, organizationId: ctx.organizationId!, role: p.role, active: true, since: todayISO() });
      for (const agencyId of agencyIds) setResponsibility(db, ctx, agencyId, existing.id, p.validFrom);
      audit(db, ctx, "member.attach", existing.email);
      return { status: "confirmed", entityId: existing.id, message: "attached" };
    }
    const token = `inv-${uid().slice(0, 8)}`;
    db.invitations.push({ token, organizationId: ctx.organizationId!, role: p.role, agencyIds, contact, state: "pending", createdAt: new Date().toISOString(), invitedBy: ctx.userId! });
    // La nomination attend l'acceptation : elle porte le jeton à la place de l'utilisateur.
    for (const agencyId of agencyIds) setResponsibility(db, ctx, agencyId, `pending:${token}`, p.validFrom);
    audit(db, ctx, "member.invite", contact);
    return { status: "confirmed", entityId: token, message: "invited" };
  },
  /** Nomme (ou retire) le responsable principal d'une agence (D11). */
  "responsibility.set": (db, ctx, _r, _o, p) => {
    checkAgencies(db, ctx, [p.agencyId]);
    if (p.userId) {
      const m = membershipOf(db, p.userId, ctx.organizationId!);
      if (!m) refuse("not_member");
      if (m!.role !== "agency_manager") refuse("not_agency_manager");
    }
    setResponsibility(db, ctx, p.agencyId, p.userId, p.validFrom);
    audit(db, ctx, "responsibility.set", `${p.agencyId}:${p.userId ?? "vacant"}`);
    return { status: "confirmed", entityId: p.agencyId };
  },
  "member.deactivate": (db, ctx, _r, _o, p) => {
    const m = db.memberships.find((x) => x.id === p.membershipId && x.organizationId === ctx.organizationId);
    if (!m) refuse("not_found");
    if (!p.reason.trim()) refuse("reason_required");
    if (m!.userId === ctx.userId) refuse("cannot_deactivate_self");
    m!.active = false;
    m!.deactivatedReason = p.reason;
    const today = todayISO();
    db.responsibilities.filter((r) => r.userId === m!.userId && r.organizationId === ctx.organizationId && !r.validTo).forEach((r) => (r.validTo = addDays(today, -1) < r.validFrom ? r.validFrom : addDays(today, -1)));
    audit(db, ctx, "member.deactivate", m!.userId);
    return { status: "confirmed", entityId: m!.id };
  },
  "invitation.accept": (db, _ctx, _r, _o, p) => {
    const inv = db.invitations.find((i) => i.token === p.token);
    if (!inv) refuse("invitation_invalid");
    if (inv!.state === "expired") refuse("invitation_expired");
    if (inv!.state === "used") refuse("invitation_used");
    let user = db.users.find((u) => u.email.toLowerCase() === inv!.contact || u.phone === inv!.contact);
    if (!user) {
      if (p.password.length < 8 || !p.name.trim()) refuse("fields_required");
      user = { id: uid("usr"), name: p.name.trim(), email: inv!.contact.includes("@") ? inv!.contact : `${inv!.contact}@tel.farman.cm`, phone: inv!.contact.includes("@") ? "" : inv!.contact, password: p.password, platformRole: "user", language: "fr", createdAt: new Date().toISOString() };
      db.users.push(user);
    }
    if (db.memberships.some((m) => m.userId === user!.id && m.organizationId === inv!.organizationId && m.active)) refuse("already_member");
    db.memberships.push({ id: uid("mbr"), userId: user.id, organizationId: inv!.organizationId, role: inv!.role, active: true, since: todayISO() });
    db.responsibilities.filter((r) => r.userId === `pending:${inv!.token}`).forEach((r) => (r.userId = user!.id));
    inv!.state = "used";
    return { status: "confirmed", entityId: inv!.organizationId, message: user.id };
  },
  "invitation.decline": (db, _c, _r, _o, p) => {
    const inv = db.invitations.find((i) => i.token === p.token && i.state === "pending");
    if (!inv) refuse("invitation_invalid");
    inv!.state = "expired";
    // Une nomination jamais acceptée disparaît : l'agence redevient sans responsable.
    db.responsibilities = db.responsibilities.filter((r) => r.userId !== `pending:${inv!.token}`);
    return { status: "confirmed" };
  },
});
