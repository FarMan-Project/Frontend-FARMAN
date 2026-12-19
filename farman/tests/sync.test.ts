import { del } from "idb-keyval";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// The network and the simulated latency are under test control.
const net = vi.hoisted(() => ({ online: true, onSend: undefined as undefined | (() => void) }));
vi.mock("@/lib/sync/network", () => ({ isOnline: () => net.online }));
vi.mock("@/lib/mock/util", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/mock/util")>()),
  sleep: () => {
    net.onSend?.();
    return Promise.resolve();
  },
}));

import { getDb, initDb, resetDb } from "@/lib/mock/db";
import { DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { headquartersOf, scopePenIds, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import { flush, OfflineError, submit } from "@/lib/sync/engine";
import { getPartition, loadPartition, lockPartition, partitionKey, queueStorageKey, updateOp } from "@/lib/sync/queue";
import { todayISO } from "@/lib/format";

let ctx: Ctx;
let part: string;
const tick = () => new Promise((r) => setTimeout(r, 30));

function batchInScope() {
  const db = getDb();
  const pens = scopePenIds(db, ctx.userId!, ctx.organizationId!);
  return db.batches.find((b) => b.organizationId === ctx.organizationId && pens.includes(b.penId) && b.state !== "closed")!;
}

function observation(note: string): Command {
  const b = batchInScope();
  return { type: "journal.record", payload: { batchId: b.id, penId: b.penId, type: "observation", activityDate: todayISO(), note } };
}

/** Simulates a page reload: memory is dropped, the partition is read back from IndexedDB. */
async function reload() {
  lockPartition(part);
  await tick();
  return loadPartition(part);
}

beforeAll(async () => {
  await initDb();
});

beforeEach(async () => {
  await resetDb();
  net.online = true;
  net.onSend = undefined;
  const db = getDb();
  const organizationId = db.organizations.find((f) => f.code === "FM-001")!.id;
  ctx = { userId: db.users.find((u) => u.email === DEMO_ACCOUNTS.agencyManager)!.id, organizationId, agencyId: headquartersOf(db, organizationId)!.id };
  part = partitionKey(ctx.organizationId!, ctx.agencyId!, ctx.userId!);
  lockPartition(part);
  await del(queueStorageKey(part));
  await tick();
});

describe("offline queue (R4, TR-03)", () => {
  it("keeps entries pending offline, survives a reload, then confirms them in causal order", async () => {
    net.online = false;
    const ids: string[] = [];
    for (const n of [1, 2, 3]) {
      const out = await submit(ctx, observation(`note ${n}`));
      expect(out.queued).toBe(true);
      ids.push(out.operationId);
    }
    expect(getPartition(part).ops.map((o) => o.status)).toEqual(["pending", "pending", "pending"]);
    expect(getDb().serverOps.some((o) => ids.includes(o.operationId))).toBe(false);

    const restored = await reload();
    expect(restored.ops.map((o) => o.operationId)).toEqual(ids);
    expect(restored.ops.every((o) => o.status === "pending")).toBe(true);

    net.online = true;
    await flush(ctx);
    expect(getPartition(part).ops.every((o) => o.status === "confirmed")).toBe(true);
    const order = getDb()
      .serverOps.filter((o) => ids.includes(o.operationId))
      .map((o) => o.operationId);
    expect(order).toEqual(ids);
    expect(getPartition(part).lastSuccess).toBeDefined();
  });

  it("never queues online-only commands", async () => {
    net.online = false;
    const owner = { ...ctx, userId: getDb().users.find((u) => u.email === DEMO_ACCOUNTS.businessOwner)!.id };
    await expect(submit(owner, { type: "customer.save", payload: { name: "Client", contact: "", city: "" } })).rejects.toBeInstanceOf(OfflineError);
  });
});

describe("delivery guarantees (R2)", () => {
  it("resends an unacknowledged operation with the same id and applies it once", async () => {
    const b = batchInScope();
    const cause = getDb().lossCauses.find((c) => c.organizationId === ctx.organizationId)!.id;
    const before = b.currentCount;
    const cmd: Command = { type: "journal.record", payload: { batchId: b.id, penId: b.penId, type: "mortality", activityDate: todayISO(), mortality: 2, mortalityCauseId: cause } };
    const out = await submit(ctx, cmd, { operationId: "mort-1" });
    expect(out.result?.status).toBe("confirmed");

    // The acknowledgement is "lost": the device still thinks the operation is pending.
    updateOp(part, "mort-1", { status: "pending" });
    await flush(ctx);

    const db = getDb();
    expect(getPartition(part).ops.find((o) => o.operationId === "mort-1")!.status).toBe("confirmed");
    expect(db.batches.find((x) => x.id === b.id)!.currentCount).toBe(before - 2);
    expect(db.journal.filter((j) => j.operationId === "mort-1")).toHaveLength(1);
  });

  it("puts an interrupted send back to pending and stops the flush", async () => {
    net.online = false;
    await submit(ctx, observation("a"));
    await submit(ctx, observation("b"));
    net.online = true;
    net.onSend = () => (net.online = false); // the network drops during the first send
    await flush(ctx);
    const ops = getPartition(part).ops;
    expect(ops.map((o) => o.status)).toEqual(["pending", "pending"]);
    expect(ops[0].attempts).toBe(1);
    expect(ops[1].attempts).toBe(0);
  });

  it("rejects an operation whose dependency was refused", async () => {
    const db = getDb();
    const inScope = scopePenIds(db, ctx.userId!, ctx.organizationId!);
    const outside = db.batches.find((b) => b.organizationId === ctx.organizationId && !inScope.includes(b.penId))!;
    net.online = false;
    const a = await submit(ctx, { type: "journal.record", payload: { batchId: outside.id, penId: outside.penId, type: "observation", activityDate: todayISO(), note: "hors périmètre" } });
    const b = await submit(ctx, observation("dépend de a"), { dependsOn: [a.operationId] });
    net.online = true;
    await flush(ctx);
    const ops = getPartition(part).ops;
    expect(ops.find((o) => o.operationId === a.operationId)!.result).toMatchObject({ status: "rejected", message: "forbidden" });
    expect(ops.find((o) => o.operationId === b.operationId)!.result).toMatchObject({ status: "rejected", message: "dependency_failed" });
  });

  it("reports a reused id with different content as a conflict, with the server's recording time", async () => {
    await submit(ctx, observation("version 1"), { operationId: "dup-1" });
    lockPartition(part);
    await del(queueStorageKey(part));
    await tick();
    const out = await submit(ctx, observation("version 2"), { operationId: "dup-1" });
    expect(out.result?.status).toBe("conflict");
    expect(out.result?.message).toBe("operation_id_reused");
    expect(out.result?.serverRecordedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
