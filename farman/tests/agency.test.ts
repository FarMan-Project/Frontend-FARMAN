import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, headquartersOf, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import type { DB } from "@/lib/domain/types";
import { partitionKey, partitionOf } from "@/lib/sync/queue";
import { todayISO } from "@/lib/format";

// FarMan v2, phase 1: Organization › Agency. Every organization has a headquarters
// (Kernel AgencyResponse.isHeadquarter); the ctx agency plays the X-Agency-Id header.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command) => commit(db, ctx, { operationId: `ag-${++seq}`, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const org = (code: string) => db.organizations.find((o) => o.code === code)!.id;

let owner: Ctx;

beforeEach(() => {
  db = buildSeed();
  owner = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: org("FM-001") };
});

describe("seed", () => {
  it("gives every organization exactly one active headquarters", () => {
    for (const o of db.organizations) {
      const hqs = db.agencies.filter((a) => a.organizationId === o.id && a.isHeadquarter);
      expect(hqs).toHaveLength(1);
      expect(hqs[0]).toMatchObject({ status: "active", code: `${o.code}-SIEGE`, agencyType: "site" });
    }
  });

  it("attaches every space, batch, stock and sale to an agency of the same organization", () => {
    const agencyOrg = new Map(db.agencies.map((a) => [a.id, a.organizationId]));
    const rows = [...db.spaces, ...db.batches, ...db.balances, ...db.stockLots, ...db.receipts, ...db.sales, ...db.outputStock, ...db.movements, ...db.chickReceipts];
    expect(rows.length).toBeGreaterThan(50);
    for (const r of rows) expect(agencyOrg.get(r.agencyId)).toBe(r.organizationId);
  });
});

describe("headquarters creation", () => {
  it("creates the headquarters on self-registration, located in the chosen city", () => {
    const reg = run({ userId: null, organizationId: null }, { type: "auth.register", payload: { requestId: "r-ag", name: "Awa", email: "awa@agence.cm", phone: "", password: "motdepasse1", organizationName: "Test", longName: "", activityTypeCode: "PIG", cityId: "yaounde", language: "fr" } });
    expect(reg.status).toBe("confirmed");
    const hq = headquartersOf(db, reg.entityId!)!;
    expect(hq).toMatchObject({ isHeadquarter: true, status: "active", isPublic: false });
    expect(hq.latitude).toBeCloseTo(3.87, 1);
  });

  it("creates a single headquarters when the registration is replayed", () => {
    // Phase 2 : le provisionnement par la plateforme a disparu ; le rejeu porte sur l'inscription.
    const payload = { requestId: "p-ag", name: "Paul", email: "p@agence.cm", phone: "", password: "motdepasse1", organizationName: "Org P", longName: "", activityTypeCode: "MIXED", cityId: "douala", language: "fr" as const };
    const a = run({ userId: null, organizationId: null }, { type: "auth.register", payload });
    const b = run({ userId: null, organizationId: null }, { type: "auth.register", payload });
    expect(b.entityId).toBe(a.entityId);
    expect(db.agencies.filter((x) => x.organizationId === a.entityId)).toHaveLength(1);
  });
});

describe("agency resolution (X-Agency-Id)", () => {
  const save: Command = { type: "customer.save", payload: { name: "Client", contact: "", city: "" } };

  it("falls back to the headquarters and stamps created records with it", () => {
    const hq = headquartersOf(db, owner.organizationId!)!.id;
    const line = run(owner, { type: "space.save", payload: { spaceType: "line", name: "Ligne A", profileId: db.profiles.find((x) => x.organizationId === owner.organizationId && x.key === "poultry_broiler")!.id, description: "" } });
    const pen = run(owner, { type: "space.save", payload: { spaceType: "pen", parentSpaceId: line.entityId!, name: "Enclos A", description: "", pen: { type: "closed", capacity: 100, unit: "birds", equipment: [], state: "active" } } });
    expect(db.spaces.find((l) => l.id === line.entityId)!.agencyId).toBe(hq);
    expect(db.spaces.find((p) => p.id === pen.entityId)!.agencyId).toBe(hq);

    const item = run(owner, { type: "item.save", payload: { name: "Aliment agence", category: "feed", unit: "kg", alertThreshold: 0 } }).entityId!;
    const supplierId = db.suppliers.find((s) => s.organizationId === owner.organizationId)!.id;
    run({ ...owner, agencyId: hq }, { type: "receipt.create", payload: { itemId: item, supplierId, donation: false, activityDate: todayISO(), quantity: 10, unitCost: 300 } });
    expect(db.balances.find((b) => b.itemId === item)!.agencyId).toBe(hq);
    expect(db.stockLots.filter((l) => l.itemId === item).every((l) => l.agencyId === hq)).toBe(true);
  });

  it("refuses an agency of another organization", () => {
    const foreign = headquartersOf(db, org("FM-002"))!.id;
    expect(run({ ...owner, agencyId: foreign }, save)).toMatchObject({ status: "rejected", message: "forbidden" });
  });

  it("refuses an inactive agency", () => {
    const hq = headquartersOf(db, owner.organizationId!)!;
    hq.status = "suspended";
    expect(run({ ...owner, agencyId: hq.id }, save)).toMatchObject({ status: "rejected", message: "forbidden" });
  });
});

describe("offline queue partition", () => {
  it("separates queues per organization, agency and user", () => {
    expect(partitionKey("o", "a1", "u")).not.toBe(partitionKey("o", "a2", "u"));
    expect(partitionOf({ organizationId: "o", agencyId: "a1", userId: "u" })).toBe("o:a1:u");
    expect(partitionOf({ organizationId: "o", agencyId: null, userId: "u" })).toBeNull();
  });
});
