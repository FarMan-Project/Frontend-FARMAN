// Membres et invitations (Kernel /api/employees, responsabilités opérationnelles des agences).
import { addDays, todayISO } from "@/lib/format";
import { uid } from "../util";
import { refuse, membershipOf, audit, setAssignments, defaultUnits, defineHandlers } from "../core";

export const employeesHandlers = defineHandlers({
  "member.invite": (db, ctx, _r, _o, p) => {
    const contact = p.contact.trim().toLowerCase();
    if (!contact) refuse("contact_required");
    const existing = db.users.find((u) => u.email.toLowerCase() === contact || u.phone === contact);
    if (existing && db.memberships.some((m) => m.userId === existing.id && m.organizationId === ctx.organizationId && m.active)) refuse("already_member");
    if (existing) {
      db.memberships.push({ id: uid("mbr"), userId: existing.id, organizationId: ctx.organizationId!, role: p.role, active: true, since: todayISO() });
      setAssignments(db, ctx, existing.id, p.penIds, p.lineIds, p.validFrom);
      audit(db, ctx, "member.attach", existing.email);
      return { status: "confirmed", entityId: existing.id, message: "attached" };
    }
    const token = `inv-${uid().slice(0, 8)}`;
    db.invitations.push({ token, organizationId: ctx.organizationId!, role: p.role, contact, state: "pending", createdAt: new Date().toISOString(), invitedBy: ctx.userId! });
    // Pending assignments are stored on the invitation token via a placeholder user id.
    db.assignments.push(
      ...p.penIds.map((penId) => ({ id: uid("asg"), organizationId: ctx.organizationId!, userId: `pending:${token}`, penId, validFrom: p.validFrom })),
      ...p.lineIds.map((lineId) => ({ id: uid("asg"), organizationId: ctx.organizationId!, userId: `pending:${token}`, lineId, validFrom: p.validFrom })),
    );
    audit(db, ctx, "member.invite", contact);
    return { status: "confirmed", entityId: token, message: "invited" };
  },
  "assignment.set": (db, ctx, _r, _o, p) => {
    if (!membershipOf(db, p.userId, ctx.organizationId!)) refuse("not_member");
    setAssignments(db, ctx, p.userId, p.penIds, p.lineIds, p.validFrom);
    audit(db, ctx, "assignment.set", p.userId);
    return { status: "confirmed", entityId: p.userId };
  },
  "member.deactivate": (db, ctx, _r, _o, p) => {
    const m = db.memberships.find((x) => x.id === p.membershipId && x.organizationId === ctx.organizationId);
    if (!m) refuse("not_found");
    if (!p.reason.trim()) refuse("reason_required");
    if (m!.userId === ctx.userId) refuse("cannot_deactivate_self");
    m!.active = false;
    m!.deactivatedReason = p.reason;
    const today = todayISO();
    db.assignments.filter((a) => a.userId === m!.userId && a.organizationId === ctx.organizationId && !a.validTo).forEach((a) => (a.validTo = addDays(today, -1)));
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
    db.assignments.filter((a) => a.userId === `pending:${inv!.token}`).forEach((a) => (a.userId = user!.id));
    inv!.state = "used";
    const organization = db.organizations.find((f) => f.id === inv!.organizationId)!;
    if (inv!.role === "business_owner" && organization.status === "pending_owner") {
      organization.status = "active";
      if (!db.units.some((u) => u.organizationId === organization.id)) db.units.push(...defaultUnits(organization.id));
    }
    return { status: "confirmed", entityId: inv!.organizationId, message: user.id };
  },
  "invitation.decline": (db, _c, _r, _o, p) => {
    const inv = db.invitations.find((i) => i.token === p.token && i.state === "pending");
    if (!inv) refuse("invitation_invalid");
    inv!.state = "expired";
    return { status: "confirmed" };
  },
});
