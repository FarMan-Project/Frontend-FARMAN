"use client";

import { getDb, mutate } from "@/lib/mock/db";
import { commit, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import { isOfflineCapable } from "@/lib/mock/commands";
import type { CommitResult } from "@/lib/domain/types";
import { sleep, uid } from "@/lib/mock/util";
import { isOnline } from "./network";
import { enqueue, getPartition, partitionOf, updateOp, type QueuedOp } from "./queue";

export class OfflineError extends Error {
  constructor() {
    super("offline");
  }
}

const latency = () => 180 + Math.random() * 260;

/** Simulated round-trip: the server persists, then acknowledges (SY-01). */
async function send(ctx: Ctx, operationId: string, command: Command): Promise<CommitResult> {
  await sleep(latency());
  if (!isOnline()) throw new OfflineError();
  return mutate((db) => commit(db, ctx, { operationId, command }));
}

/** Online-only commands (configuration, receipts, sales): fail fast when offline. */
export async function call(ctx: Ctx, command: Command, operationId = uid()): Promise<CommitResult> {
  if (!isOnline()) throw new OfflineError();
  return send(ctx, operationId, command);
}

export interface SubmitOutcome {
  queued: boolean;
  operationId: string;
  result?: CommitResult;
}

/**
 * Field facts go through the local queue: stored first ("en attente"), then sent.
 * The caller never sees "success" until the server has acknowledged.
 */
export async function submit(ctx: Ctx, command: Command, opts: { operationId?: string; dependsOn?: string[] } = {}): Promise<SubmitOutcome> {
  if (!isOfflineCapable(command.type)) {
    const result = await call(ctx, command, opts.operationId);
    return { queued: false, operationId: opts.operationId ?? "", result };
  }
  const p = partitionOf(ctx);
  if (!p) throw new Error("no_partition"); // un fait de terrain se saisit toujours dans une organisation et une agence
  const op: QueuedOp = { operationId: opts.operationId ?? uid(), command, createdAt: new Date().toISOString(), status: "pending", attempts: 0, dependsOn: opts.dependsOn };
  enqueue(p, op);
  if (!isOnline()) return { queued: true, operationId: op.operationId };
  await flush(ctx);
  const after = getPartition(p).ops.find((o) => o.operationId === op.operationId);
  return { queued: after?.status === "pending", operationId: op.operationId, result: after?.result };
}

let flushing = false;

/** Sends pending operations in causal (creation) order. Safe to call repeatedly. */
export async function flush(ctx: Ctx) {
  const p = partitionOf(ctx);
  if (flushing || !p) return;
  flushing = true;
  try {
    const pending = [...getPartition(p).ops].filter((o) => o.status === "pending").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const op of pending) {
      if (!isOnline()) break;
      const deps = (op.dependsOn ?? []).map((id) => getPartition(p).ops.find((o) => o.operationId === id));
      if (deps.some((d) => d && d.status === "pending")) continue;
      if (deps.some((d) => d && (d.status === "rejected" || d.status === "conflict"))) {
        updateOp(p, op.operationId, { status: "rejected", result: { status: "rejected", message: "dependency_failed" } });
        continue;
      }
      updateOp(p, op.operationId, { status: "sending", attempts: op.attempts + 1 });
      try {
        const result = await send(ctx, op.operationId, op.command);
        updateOp(p, op.operationId, { status: result.status, result, confirmedAt: new Date().toISOString() });
      } catch {
        updateOp(p, op.operationId, { status: "pending" });
        break;
      }
    }
  } finally {
    flushing = false;
  }
}

export function isFlushing() {
  return flushing;
}

export { getDb };
