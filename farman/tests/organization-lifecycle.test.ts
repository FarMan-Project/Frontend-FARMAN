import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import { COMMAND_ROUTES } from "@/lib/kernel/routes";
import type { DB, OrganizationStatus } from "@/lib/domain/types";

// Phase 2 (PLAN-V2.md) : demande, validation et cycle de vie des organisations.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command, operationId = `lc-${++seq}`) => commit(db, ctx, { operationId, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const org = (code: string) => db.organizations.find((o) => o.code === code)!;

let admin: Ctx;
beforeEach(() => {
  db = buildSeed();
  admin = { userId: user(DEMO_ACCOUNTS.admin), organizationId: null };
});

const STATUSES: OrganizationStatus[] = ["pending", "active", "rejected", "suspended", "closed"];
const DECISIONS = ["approve", "reject", "suspend", "reopen", "close"] as const;
// Écrite à la main (et non tirée de TRANSITIONS) pour que le test vérifie vraiment la table.
const ALLOWED: Record<(typeof DECISIONS)[number], Partial<Record<OrganizationStatus, OrganizationStatus>>> = {
  approve: { pending: "active" },
  reject: { pending: "rejected" },
  suspend: { active: "suspended" },
  reopen: { suspended: "active" },
  close: { suspended: "closed", rejected: "closed" },
};

describe("matrice des transitions (R5)", () => {
  const cases = DECISIONS.flatMap((d) => STATUSES.map((s) => [d, s] as const));
  it.each(cases)("%s depuis %s", (decision, from) => {
    const o = org("FM-005");
    o.status = from;
    const before = db.organizationStatusChanges.length;
    const r = run(admin, { type: `organization.${decision}`, payload: { organizationId: o.id, reason: "Motif de test" } });
    const to = ALLOWED[decision][from];
    if (to) {
      expect(r.status).toBe("confirmed");
      expect(o.status).toBe(to);
      expect(db.organizationStatusChanges.at(-1)).toMatchObject({ organizationId: o.id, action: decision, from, to, reason: "Motif de test" });
    } else {
      expect(r).toMatchObject({ status: "rejected", message: "transition_invalid" });
      expect(o.status).toBe(from);
      expect(db.organizationStatusChanges.length).toBe(before);
    }
  });

  it("n'autorise la nouvelle soumission qu'après un refus", () => {
    const o = org("FM-006");
    const owner: Ctx = { userId: user(DEMO_ACCOUNTS.rejected), organizationId: o.id };
    const payload = { organizationName: "Porcherie de la Sanaga", longName: "Mvondo et Fils SARL", activityTypeCode: "PIG", cityId: "douala", note: "Raison sociale corrigée." };
    for (const s of STATUSES.filter((x) => x !== "rejected")) {
      o.status = s;
      expect(run(owner, { type: "organization.resubmit", payload }).status, s).toBe("rejected");
    }
    o.status = "rejected";
    expect(run(owner, { type: "organization.resubmit", payload }).status).toBe("confirmed");
    expect(o).toMatchObject({ status: "pending", longName: "Mvondo et Fils SARL" });
    expect(db.organizationStatusChanges.filter((h) => h.organizationId === o.id).map((h) => h.action)).toEqual(["submit", "reject", "resubmit"]);
  });
});

describe("motif", () => {
  it.each(["reject", "suspend", "reopen", "close"] as const)("est obligatoire pour %s", (decision) => {
    const o = org("FM-005");
    o.status = Object.keys(ALLOWED[decision])[0] as OrganizationStatus;
    expect(run(admin, { type: `organization.${decision}`, payload: { organizationId: o.id, reason: "  " } }).message).toBe("reason_required");
  });

  it("est facultatif pour approve", () => {
    expect(run(admin, { type: "organization.approve", payload: { organizationId: org("FM-004").id, reason: "" } }).status).toBe("confirmed");
  });
});

describe("décision envoyée deux fois", () => {
  it("n'est appliquée qu'une fois, même opération ou non", () => {
    const o = org("FM-004");
    const count = () => db.organizationStatusChanges.filter((h) => h.organizationId === o.id).length;
    const before = count();
    const cmd: Command = { type: "organization.approve", payload: { organizationId: o.id, reason: "" } };
    const r1 = run(admin, cmd, "approve-1");
    expect(run(admin, cmd, "approve-1")).toEqual(r1); // R2 : même Idempotency-Key
    expect(run(admin, cmd, "approve-2").message).toBe("transition_invalid"); // nouvelle opération : déjà active
    expect(count()).toBe(before + 1);
  });
});

describe("accès des membres", () => {
  const save: Command = { type: "customer.save", payload: { name: "X", contact: "", city: "" } };

  it.each([
    ["suspended", "organization_suspended"],
    ["closed", "organization_closed"],
    ["pending", "organization_pending"],
    ["rejected", "organization_rejected"],
  ] as const)("une organisation %s bloque ses membres", (status, refusal) => {
    const nord = org("FM-001");
    nord.status = status;
    expect(run({ userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: nord.id }, save).message).toBe(refusal);
    expect(run({ userId: user(DEMO_ACCOUNTS.agencyManager), organizationId: nord.id }, { type: "alert.acknowledge", payload: { alertId: "x" } }).message).toBe(refusal);
    // Les commandes personnelles restent possibles (lire ses notifications).
    expect(run({ userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: nord.id }, { type: "notification.read", payload: { ids: [] } }).status).toBe("confirmed");
  });

  it("la fermeture annule les invitations en attente", () => {
    const nord = org("FM-001");
    run(admin, { type: "organization.suspend", payload: { organizationId: nord.id, reason: "Contrôle" } });
    run(admin, { type: "organization.close", payload: { organizationId: nord.id, reason: "Fermeture demandée" } });
    expect(db.invitations.filter((i) => i.organizationId === nord.id && i.state === "pending")).toEqual([]);
  });
});

describe("demande et notifications (2.1, 2.7)", () => {
  it("l'inscription crée une demande en attente et prévient la plateforme", () => {
    const r = run({ userId: null, organizationId: null }, { type: "auth.register", payload: { requestId: "r-lc", name: "Awa", email: "awa@lc.cm", phone: "", password: "motdepasse1", organizationName: "Élevage Awa", longName: "", activityTypeCode: "FISH", cityId: "kribi", language: "fr" } });
    const o = db.organizations.find((x) => x.id === r.entityId)!;
    expect(o).toMatchObject({ status: "pending", service: "FARMAN", businessActorId: r.message, activityTypeCode: "FISH", city: "Kribi", longName: "Élevage Awa" });
    expect(db.organizationStatusChanges.filter((h) => h.organizationId === o.id)).toMatchObject([{ action: "submit", from: null, to: "pending" }]);
    expect(db.notifications.some((n) => n.userId === admin.userId && n.href === `/admin/organisations/${o.id}`)).toBe(true);
  });

  it("chaque décision prévient le business owner, motif compris", () => {
    const o = org("FM-004");
    run(admin, { type: "organization.reject", payload: { organizationId: o.id, reason: "Pièces illisibles" } });
    const n = db.notifications.filter((x) => x.userId === user(DEMO_ACCOUNTS.pending) && x.organizationId === o.id);
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ body: "Pièces illisibles", href: "/demande", severity: "warning" });
  });
});

describe("plateforme", () => {
  it("ne peut plus créer d'organisation", () => {
    expect(Object.keys(COMMAND_ROUTES)).not.toContain("organization.provision");
    expect(Object.keys(COMMAND_ROUTES)).not.toContain("organization.setStatus");
  });

  it("les décisions sont réservées au super-admin", () => {
    const owner: Ctx = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: org("FM-001").id };
    expect(run(owner, { type: "organization.suspend", payload: { organizationId: org("FM-001").id, reason: "auto" } }).message).toBe("forbidden");
  });

  it("le super-admin ne reçoit aucune donnée d'élevage", () => {
    const r = run(admin, { type: "organization.approve", payload: { organizationId: org("FM-004").id, reason: "" } });
    expect(Object.keys(r).sort()).toEqual(["entityId", "status"]);
    expect(run({ ...admin, organizationId: org("FM-001").id }, { type: "space.save", payload: { spaceType: "line", name: "L", vocation: "broiler", description: "" } }).message).toBe("forbidden");
  });
});
