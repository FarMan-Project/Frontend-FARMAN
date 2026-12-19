// Comptes publics : inscription d'un business owner (Kernel /api/auth/sign-up, puis /api/organizations).
import type { Organization } from "@/lib/domain/types";
import { todayISO } from "@/lib/format";
import { uid } from "../util";
import { refuse, createHeadquarters, createProfiles, nextSeq, defaultSettings, defaultUnits, defineHandlers } from "../core";
import { notifyPlatform, recordLifecycle, requestFields } from "./organizations";

export const authHandlers = defineHandlers({
  /** Crée le compte et une demande d'organisation en attente : la plateforme la valide ou la refuse (phase 2). */
  "auth.register": (db, _ctx, _r, _o, p) => {
    const dup = db.organizations.find((f) => f.requestId === p.requestId);
    if (dup) return { status: "confirmed", entityId: dup.id, message: "duplicate" };
    const email = p.email.trim().toLowerCase();
    if (!p.name.trim() || !/.+@.+\..+/.test(email) || p.password.length < 8) refuse("fields_required");
    const fields = requestFields(p);
    if (db.users.some((u) => u.email.toLowerCase() === email)) refuse("email_taken");
    const userId = uid("usr");
    const organizationId = uid("org");
    const now = new Date().toISOString();
    db.users.push({ id: userId, name: p.name.trim(), email, phone: p.phone.trim(), password: p.password, platformRole: "user", language: p.language, createdAt: now });
    const seq = nextSeq(db, "organization");
    const organization: Organization = {
      id: organizationId,
      code: `FM-${String(seq + 10).padStart(3, "0")}`,
      ...fields,
      service: "FARMAN",
      businessActorId: userId,
      currency: "XAF",
      language: p.language,
      status: "pending",
      ownerContact: email,
      createdAt: now,
      settings: defaultSettings(),
      requestId: p.requestId,
    };
    db.organizations.push(organization);
    const change = recordLifecycle(db, organization, "submit", userId, "", now);
    createHeadquarters(db, organization, now);
    db.memberships.push({ id: uid("mbr"), userId, organizationId, role: "business_owner", active: true, since: todayISO() });
    db.units.push(...defaultUnits(organizationId));
    createProfiles(db, organization, now);
    notifyPlatform(db, organization, change.id, false);
    return { status: "confirmed", entityId: organizationId, message: userId };
  },
});
