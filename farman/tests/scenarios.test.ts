import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, headquartersOf, scopePenIds, type Ctx } from "@/lib/mock/server";
import { pensOf } from "@/lib/domain/spaces";
import type { Command } from "@/lib/mock/commands";
import type { DB } from "@/lib/domain/types";
import { latestWeightG } from "@/lib/domain/metrics";
import { stripAmounts } from "@/lib/services/scope";
import { todayISO } from "@/lib/format";

// Acceptance scenarios of instructions.md §9, checked on the simulated server.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command) => commit(db, ctx, { operationId: `op-${++seq}`, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const organization = (code: string) => db.organizations.find((f) => f.code === code)!.id;
const today = todayISO();

let owner: Ctx;
let sup: Ctx;

beforeEach(() => {
  db = buildSeed();
  owner = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: organization("FM-001") };
  sup = { userId: user(DEMO_ACCOUNTS.agencyManager), organizationId: organization("FM-001") };
});

describe("1 · Isolation (R-01)", () => {
  it("keeps the agency manager inside assigned pens and organizations", () => {
    const pens = scopePenIds(db, sup.userId!, sup.organizationId!);
    const organizationPens = pensOf(db, sup.organizationId!);
    expect(pens.length).toBeGreaterThan(0);
    expect(pens.length).toBeLessThan(organizationPens.length);
    const other = db.organizations.find((f) => f.id !== sup.organizationId && !db.memberships.some((m) => m.userId === sup.userId && m.organizationId === f.id))!;
    expect(run({ ...sup, organizationId: other.id }, { type: "customer.save", payload: { name: "X", contact: "", city: "" } }).message).toBe("forbidden");
  });

  it("refuses farming commands to the super-admin", () => {
    const admin = { userId: user(DEMO_ACCOUNTS.admin), organizationId: owner.organizationId };
    expect(run(admin, { type: "space.save", payload: { spaceType: "line", name: "L", profileId: "x", description: "" } }).message).toBe("forbidden");
  });
});

describe("2 · Onboarding (SA-02, PR-01, PR-02)", () => {
  it("registers an organization, configures it, invites an agency manager who sees pens only once appointed", () => {
    const reg = run({ userId: null, organizationId: null }, { type: "auth.register", payload: { requestId: "req-1", name: "Awa Test", email: "awa@test.cm", phone: "", password: "motdepasse1", organizationName: "Ferme Test", longName: "", activityTypeCode: "POULTRY_BROILER", cityId: "yaounde", language: "fr" } });
    expect(reg.status).toBe("confirmed");
    const me: Ctx = { userId: reg.message!, organizationId: reg.entityId! };
    // v2, phase 2 : la demande est validée par la plateforme avant toute configuration.
    run({ userId: user(DEMO_ACCOUNTS.admin), organizationId: null }, { type: "organization.approve", payload: { organizationId: me.organizationId!, reason: "" } });

    // Les profils d'élevage sont copiés à l'inscription ; le type d'activité active le profil chair.
    const broilerProfile = db.profiles.find((x) => x.organizationId === me.organizationId && x.key === "poultry_broiler")!;
    expect(broilerProfile.enabled).toBe(true);
    const line = run(me, { type: "space.save", payload: { spaceType: "line", name: "Chair 1", profileId: broilerProfile.id, description: "" } });
    const pen = run(me, { type: "space.save", payload: { spaceType: "pen", parentSpaceId: line.entityId!, name: "Enclos 1", description: "", pen: { type: "closed", capacity: 500, unit: "birds", equipment: [], state: "active" } } });
    const cat = run(me, { type: "category.save", payload: { name: "Démarrage", profileId: broilerProfile.id, minAgeDays: 0, maxAgeDays: 10 } });
    expect([line.status, pen.status, cat.status]).toEqual(["confirmed", "confirmed", "confirmed"]);

    const inv = run(me, { type: "member.invite", payload: { contact: "nouveau@test.cm", role: "agency_manager", agencyIds: [], validFrom: today } });
    expect(inv.message).toBe("invited");
    const acc = run({ userId: null, organizationId: null }, { type: "invitation.accept", payload: { token: inv.entityId!, name: "Paul Test", password: "motdepasse1" } });
    expect(acc.status).toBe("confirmed");
    const newSup = acc.message!;
    expect(scopePenIds(db, newSup, me.organizationId!)).toEqual([]);

    // 3.2 : le business owner nomme le responsable de l'agence ; il voit alors tous ses enclos.
    run(me, { type: "responsibility.set", payload: { agencyId: headquartersOf(db, me.organizationId!)!.id, userId: newSup, validFrom: today } });
    expect(scopePenIds(db, newSup, me.organizationId!)).toEqual([pen.entityId]);
  });
});

describe("3 · Stock and cost (R-05, PR-05)", () => {
  it("consumes feed at CMP and never exposes amounts to the agency manager", () => {
    const item = run(owner, { type: "item.save", payload: { name: "Aliment test", category: "feed", unit: "kg", alertThreshold: 0 } }).entityId!;
    const supplierId = db.suppliers.find((s) => s.organizationId === owner.organizationId)!.id;
    const base = { itemId: item, supplierId, donation: false, activityDate: today };
    run(owner, { type: "receipt.create", payload: { ...base, quantity: 50, unitCost: 400 } });
    run(owner, { type: "receipt.create", payload: { ...base, quantity: 50, unitCost: 500 } });
    expect(db.balances.find((b) => b.itemId === item)).toMatchObject({ quantity: 100, cmp: 450 });

    const b = db.batches.find((x) => scopePenIds(db, sup.userId!, sup.organizationId!).includes(x.penId) && x.state !== "closed")!;
    const r = run(sup, { type: "journal.record", payload: { batchId: b.id, penId: b.penId, type: "feed", activityDate: today, feedItemId: item, feedKg: 10 } });
    expect(r.status).toBe("confirmed");
    const entry = db.journal.find((j) => j.id === r.entityId)!;
    expect(entry.valuedCost).toBe(4500);
    expect(db.balances.find((x) => x.itemId === item)!.quantity).toBe(90);

    // R4: what the agency manager receives has no monetary field, at any depth.
    const seen = JSON.stringify(stripAmounts({ entry, movements: db.movements.filter((m) => m.itemId === item), batch: b }));
    for (const key of ["valuedCost", "unitCost", "cmp", "purchaseCost", "total", "unitPrice"]) expect(seen).not.toContain(`"${key}"`);
  });
});

describe("4 · Biological cycle (R-02 subset)", () => {
  it("installs within capacity, records the journal, flags a big loss and reconciles headcount after sales", () => {
    // Owner receives chicks; agency managers are notified.
    const broiler = db.profiles.find((x) => x.organizationId === owner.organizationId && x.key === "poultry_broiler")!.id;
    const breed = db.breeds.find((x) => x.profileId === broiler)!.id;
    const supplierId = db.suppliers.find((s) => s.organizationId === owner.organizationId)!.id;
    const chk = run(owner, { type: "chickReceipt.create", payload: { supplierId, profileId: broiler, breedId: breed, quantity: 80, unitCost: 500, activityDate: today } });
    expect(db.notifications.some((n) => n.userId === sup.userId && n.href === "/agence/lots/installer")).toBe(true);

    // A new 200-bird pen in the agency the manager leads: 80 + 30 fit, 100 more does not without a waiver.
    const hq = headquartersOf(db, owner.organizationId!)!.id;
    const lineId = db.spaces.find((l) => l.agencyId === hq && l.spaceType === "line" && l.profileId === broiler)!.id;
    const penId = run(owner, { type: "space.save", payload: { spaceType: "pen", parentSpaceId: lineId, name: "Enclos test", description: "", pen: { type: "closed", capacity: 200, unit: "birds", equipment: [], state: "active" } } }).entityId!;
    expect(scopePenIds(db, sup.userId!, sup.organizationId!)).toContain(penId);
    const install = (batchId: string, count: number, extra: object = {}) =>
      run(sup, { type: "batch.install", payload: { batchId, profileId: broiler, breedId: breed, hatchDate: today, hatchEstimated: false, count, penId, name: batchId, ...extra } });
    expect(install("b-80", 80, { chickReceiptId: chk.entityId }).status).toBe("confirmed");
    expect(install("b-30", 30).status).toBe("confirmed");
    expect(install("b-100", 100).message).toBe("capacity_exceeded");
    expect(install("b-100", 100, { waiverReason: "Dérogation validée" }).status).toBe("confirmed");

    const batch = db.batches.find((b) => b.id === "b-80")!;
    expect(batch.purchaseCost).toBe(80 * 500);
    const cause = db.lossCauses.find((c) => c.organizationId === owner.organizationId)!.id;

    // Journal: mortality and weighing.
    expect(run(sup, { type: "journal.record", payload: { batchId: batch.id, penId, type: "mortality", activityDate: today, mortality: 1, mortalityCauseId: cause } }).status).toBe("confirmed");
    expect(run(sup, { type: "journal.record", payload: { batchId: batch.id, penId, type: "weighing", activityDate: today, sampleSize: 10, sampleWeightKg: 0.45 } }).status).toBe("confirmed");
    expect(latestWeightG(batch.id, db.journal)).toBe(45);

    // A loss above the 2 % threshold waits for the owner and notifies them.
    const loss = run(sup, { type: "loss.declare", payload: { lossType: "birds", quantity: 5, batchId: batch.id, causeId: cause, note: "", activityDate: today } });
    expect(db.losses.find((l) => l.id === loss.entityId)!.status).toBe("awaiting_confirmation");
    expect(db.notifications.some((n) => n.userId === owner.userId && n.severity === "critical" && n.href === `/proprietaire/lots/${batch.id}`)).toBe(true);

    // Sale of live birds straight from the batch: no output-stock entry (D-08).
    const customerId = db.customers.find((c) => c.organizationId === owner.organizationId)!.id;
    const broilersBefore = db.outputStock.find((o) => o.organizationId === owner.organizationId && o.product === "broilers")?.available ?? 0;
    expect(run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "broilers", batchId: batch.id, quantity: 20, unitPrice: 3000, activityDate: today } }).status).toBe("confirmed");
    expect(db.outputStock.find((o) => o.organizationId === owner.organizationId && o.product === "broilers")?.available ?? 0).toBe(broilersBefore);

    // Headcount reconciles exactly: 80 − 1 dead − 5 lost − 20 sold.
    expect(batch.currentCount).toBe(54);
  });

  it("refuses unbalanced egg classes and moves collected eggs to output stock", () => {
    const layer = db.batches.find((b) => b.code.startsWith("PON") && b.state === "in_production" && scopePenIds(db, sup.userId!, sup.organizationId!).includes(b.penId))!;
    const egg = (eggsTotal: number, eggsStandard: number, eggsBroken: number, eggsDowngraded: number) =>
      run(sup, { type: "journal.record", payload: { batchId: layer.id, penId: layer.penId, type: "eggs", activityDate: today, eggsTotal, eggsStandard, eggsBroken, eggsDowngraded } });
    expect(egg(100, 90, 5, 10).message).toBe("eggs_unbalanced");
    const row = () => db.outputStock.find((o) => o.organizationId === owner.organizationId && o.product === "eggs_standard")!.available;
    const before = row();
    expect(egg(100, 90, 4, 6).status).toBe("confirmed");
    expect(row()).toBe(before + 90);

    // The owner sells eggs from output stock.
    const customerId = db.customers.find((c) => c.organizationId === owner.organizationId)!.id;
    run(owner, { type: "sale.create", payload: { customerId, source: "output_stock", product: "eggs_standard", quantity: 30, unitPrice: 80, activityDate: today } });
    expect(row()).toBe(before + 60);
  });
});

describe("5 · Offline arbitration (TR-03, TR-04)", () => {
  it("turns the second of two concurrent 30 kg consumptions from 50 kg into an owner-visible anomaly", () => {
    // Phase 3 : une agence n'a qu'un responsable ; la seconde saisie vient du business owner, sur le même stock du siège.
    const item = run(owner, { type: "item.save", payload: { name: "Aliment partagé", category: "feed", unit: "kg", alertThreshold: 0 } }).entityId!;
    const supplierId = db.suppliers.find((s) => s.organizationId === owner.organizationId)!.id;
    run(owner, { type: "receipt.create", payload: { itemId: item, supplierId, donation: false, activityDate: today, quantity: 50, unitCost: 400 } });
    const feed = (who: Ctx) => {
      const b = db.batches.find((x) => scopePenIds(db, sup.userId!, sup.organizationId!).includes(x.penId) && x.state !== "closed")!;
      return run(who, { type: "journal.record", payload: { batchId: b.id, penId: b.penId, type: "feed", activityDate: today, feedItemId: item, feedKg: 30 } });
    };
    expect(feed(sup).anomaly).toBeUndefined();
    const second = feed(owner);
    expect(second.status).toBe("confirmed"); // the field fact is kept
    expect(second.anomaly).toBe("insufficient_stock");
    expect(db.anomalies.filter((a) => a.organizationId === owner.organizationId && a.status === "open" && a.kind === "insufficient_stock")).not.toHaveLength(0);
  });
});

describe("6 · Honest data (R6)", () => {
  it("leaves unknown values empty instead of zero", () => {
    const noCost = db.batches.find((b) => b.purchaseCost === null)!;
    expect(noCost).toBeDefined();
    const fresh = db.batches.find((b) => !db.journal.some((j) => j.batchId === b.id && j.type === "weighing"));
    if (fresh) expect(latestWeightG(fresh.id, db.journal)).toBeNull();
  });
});

describe("7 · Suspension (SA-03)", () => {
  it("blocks members while suspended and restores access on reactivation", () => {
    const admin: Ctx = { userId: user(DEMO_ACCOUNTS.admin), organizationId: null };
    const customers = db.customers.filter((c) => c.organizationId === owner.organizationId).length;
    run(admin, { type: "organization.suspend", payload: { organizationId: owner.organizationId!, reason: "test" } });
    expect(run(owner, { type: "customer.save", payload: { name: "X", contact: "", city: "" } }).message).toBe("organization_suspended");
    run(admin, { type: "organization.reopen", payload: { organizationId: owner.organizationId!, reason: "test" } });
    expect(run(owner, { type: "customer.save", payload: { name: "Y", contact: "", city: "" } }).status).toBe("confirmed");
    expect(db.customers.filter((c) => c.organizationId === owner.organizationId).length).toBe(customers + 1);
  });
});
