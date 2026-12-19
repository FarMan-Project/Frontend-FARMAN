import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, scopePenIds } from "@/lib/mock/server";
import type { DB } from "@/lib/domain/types";
import { todayISO } from "@/lib/format";

let db: DB;
const userId = (email: string) => db.users.find((u) => u.email === email)!.id;
const nord = () => db.organizations.find((f) => f.code === "FM-001")!.id;

beforeEach(() => {
  db = buildSeed();
});

describe("seed", () => {
  it("builds a coherent organization", () => {
    // Sept lots de volaille, la bande de truies et la portée de T-03 (porcherie de démo, 4b).
    expect(db.batches.filter((b) => b.organizationId === nord()).length).toBe(9);
    expect(db.journal.length).toBeGreaterThan(500);
    for (const bal of db.balances) expect(Number.isFinite(bal.cmp)).toBe(true);
  });
});

describe("SY-01 commit pipeline", () => {
  it("is idempotent on operationId and flags a reused id with different content (R2)", () => {
    const ctx = { userId: userId(DEMO_ACCOUNTS.agencyManager), organizationId: nord() };
    const batch = db.batches.find((b) => b.code.startsWith("PON") && scopePenIds(db, ctx.userId, ctx.organizationId).includes(b.penId))!;
    const cmd = { type: "journal.record" as const, payload: { batchId: batch.id, penId: batch.penId, type: "mortality" as const, activityDate: todayISO(), mortality: 2, mortalityCauseId: db.lossCauses.find((c) => c.organizationId === nord())!.id } };
    const before = batch.currentCount;
    const r1 = commit(db, ctx, { operationId: "op-1", command: cmd });
    const r2 = commit(db, ctx, { operationId: "op-1", command: cmd });
    expect(r1.status).toBe("confirmed");
    expect(r2).toEqual(r1);
    expect(batch.currentCount).toBe(before - 2);
    const r3 = commit(db, ctx, { operationId: "op-1", command: { ...cmd, payload: { ...cmd.payload, mortality: 3 } } });
    expect(r3.status).toBe("conflict");
  });

  it("refuses an agency manager outside their pens and a super-admin on farming data (R1)", () => {
    const sup = userId(DEMO_ACCOUNTS.agencyManager);
    const scope = scopePenIds(db, sup, nord());
    const outside = db.batches.find((b) => b.organizationId === nord() && !scope.includes(b.penId))!;
    const r = commit(db, { userId: sup, organizationId: nord() }, { operationId: "x", command: { type: "journal.record", payload: { batchId: outside.id, penId: outside.penId, type: "observation", activityDate: todayISO(), note: "test" } } });
    expect(r).toMatchObject({ status: "rejected", message: "forbidden" });
    const admin = userId(DEMO_ACCOUNTS.admin);
    const r2 = commit(db, { userId: admin, organizationId: nord() }, { operationId: "y", command: { type: "customer.save", payload: { name: "X", contact: "", city: "" } } });
    expect(r2.message).toBe("forbidden");
  });

  it("records a field fact even when stock is insufficient and opens an anomaly (TR-04)", () => {
    const ctx = { userId: userId(DEMO_ACCOUNTS.agencyManager), organizationId: nord() };
    const batch = db.batches.find((b) => b.code.startsWith("PON") && scopePenIds(db, ctx.userId, ctx.organizationId).includes(b.penId))!;
    const feed = db.items.find((i) => i.organizationId === nord() && i.name === "Aliment ponte")!;
    const bal = db.balances.find((b) => b.itemId === feed.id)!;
    const r = commit(db, ctx, { operationId: "feed-1", command: { type: "journal.record", payload: { batchId: batch.id, penId: batch.penId, type: "feed", activityDate: todayISO(), feedItemId: feed.id, feedKg: bal.quantity + 30 } } });
    expect(r.status).toBe("confirmed");
    expect(r.anomaly).toBe("insufficient_stock");
    expect(db.anomalies.some((a) => a.operationId === "feed-1")).toBe(true);
  });

  it("refuses an install above capacity without a waiver (R5)", () => {
    const ctx = { userId: userId(DEMO_ACCOUNTS.agencyManager), organizationId: nord() };
    const c1 = db.spaces.find((p) => p.name === "Enclos C1")!;
    const receipt = db.chickReceipts.find((c) => c.organizationId === nord())!;
    const payload = { batchId: "b-new", chickReceiptId: receipt.id, profileId: receipt.profileId, breedId: receipt.breedId, hatchDate: todayISO(), hatchEstimated: false, count: 900, penId: c1.id, name: "Test" };
    expect(commit(db, ctx, { operationId: "i1", command: { type: "batch.install", payload } }).message).toBe("capacity_exceeded");
    expect(receipt.installedBatchId).toBeUndefined();
    const c3 = db.spaces.find((p) => p.name === "Bâtiment C3")!;
    const ok = commit(db, ctx, { operationId: "i2", command: { type: "batch.install", payload: { ...payload, penId: c3.id, count: 990 } } });
    expect(ok.status).toBe("confirmed");
    expect(db.batches.find((b) => b.id === "b-new")!.code).toMatch(/^CHR-\d{4}-016$/);
  });

  it("values receipts at CMP and refuses a sale above stock (PR-05, PR-12)", () => {
    const ctx = { userId: userId(DEMO_ACCOUNTS.businessOwner), organizationId: nord() };
    const r = commit(db, ctx, { operationId: "it", command: { type: "item.save", payload: { name: "Maïs grain", category: "feed", unit: "kg", alertThreshold: 0 } } });
    const sup = db.suppliers.find((s) => s.organizationId === nord())!.id;
    const base = { itemId: r.entityId!, supplierId: sup, donation: false, activityDate: todayISO() };
    commit(db, ctx, { operationId: "r1", command: { type: "receipt.create", payload: { ...base, quantity: 50, unitCost: 400 } } });
    commit(db, ctx, { operationId: "r2", command: { type: "receipt.create", payload: { ...base, quantity: 50, unitCost: 500 } } });
    expect(db.balances.find((b) => b.itemId === r.entityId)).toMatchObject({ quantity: 100, cmp: 450 });
    expect(commit(db, ctx, { operationId: "r3", command: { type: "receipt.create", payload: { ...base, quantity: 5, unitCost: null } } }).message).toBe("cost_required");
    const eggs = db.outputStock.find((o) => o.organizationId === nord() && o.product === "eggs_standard")!;
    const cust = db.customers.find((c) => c.organizationId === nord())!.id;
    const sale = commit(db, ctx, { operationId: "s1", command: { type: "sale.create", payload: { customerId: cust, source: "output_stock", product: "eggs_standard", quantity: eggs.available + 1, unitPrice: 80, activityDate: todayISO() } } });
    expect(sale.message).toBe("insufficient_stock");
  });

  it("suspends an organization and blocks its members (SA-03)", () => {
    const admin = userId(DEMO_ACCOUNTS.admin);
    commit(db, { userId: admin, organizationId: null }, { operationId: "s", command: { type: "organization.suspend", payload: { organizationId: nord(), reason: "test" } } });
    const owner = userId(DEMO_ACCOUNTS.businessOwner);
    const r = commit(db, { userId: owner, organizationId: nord() }, { operationId: "c", command: { type: "customer.save", payload: { name: "X", contact: "", city: "" } } });
    expect(r.message).toBe("organization_suspended");
  });
});
