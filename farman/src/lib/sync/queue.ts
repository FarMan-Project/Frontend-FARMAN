"use client";

import { get, set } from "idb-keyval";
import { useSyncExternalStore } from "react";
import type { Command } from "@/lib/mock/commands";
import type { CommitResult } from "@/lib/domain/types";

export type OpStatus = "pending" | "sending" | "confirmed" | "conflict" | "rejected";

export interface QueuedOp {
  operationId: string;
  command: Command;
  createdAt: string;
  status: OpStatus;
  attempts: number;
  result?: CommitResult;
  confirmedAt?: string;
  dependsOn?: string[];
}

interface Partition {
  ops: QueuedOp[];
  lastSuccess?: string;
  preparedAt?: string;
  locked?: boolean;
}

const parts = new Map<string, Partition>();
const loaded = new Set<string>();
const listeners = new Set<() => void>();
let rev = 0;

export const partitionKey = (farmId: string, userId: string) => `${farmId}:${userId}`;
const idbKey = (p: string) => `farman:queue:${p}`;

function emit(p: string) {
  rev++;
  void set(idbKey(p), parts.get(p));
  listeners.forEach((l) => l());
}

export async function loadPartition(p: string): Promise<Partition> {
  if (loaded.has(p)) return parts.get(p)!;
  const stored = (await get<Partition>(idbKey(p))) ?? { ops: [] };
  // Operations interrupted mid-send go back to pending; the same operationId is resent (R2).
  stored.ops.forEach((o) => {
    if (o.status === "sending") o.status = "pending";
  });
  stored.locked = false;
  parts.set(p, stored);
  loaded.add(p);
  rev++;
  listeners.forEach((l) => l());
  return stored;
}

export function getPartition(p: string): Partition {
  return parts.get(p) ?? { ops: [] };
}

export function enqueue(p: string, op: QueuedOp) {
  const part = parts.get(p) ?? { ops: [] };
  part.ops.push(op);
  parts.set(p, part);
  emit(p);
}

export function updateOp(p: string, operationId: string, patch: Partial<QueuedOp>) {
  const part = parts.get(p);
  const op = part?.ops.find((o) => o.operationId === operationId);
  if (!part || !op) return;
  Object.assign(op, patch);
  if (patch.status === "confirmed") part.lastSuccess = new Date().toISOString();
  emit(p);
}

export function setPrepared(p: string) {
  const part = parts.get(p) ?? { ops: [] };
  part.preparedAt = new Date().toISOString();
  parts.set(p, part);
  emit(p);
}

/** Logout locks the local partition; data stays on the device but is not readable without a session. */
export function lockPartition(p: string) {
  const part = parts.get(p);
  if (!part) return;
  part.locked = true;
  emit(p);
  parts.delete(p);
  loaded.delete(p);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
const getRev = () => rev;

export function useQueueRev() {
  return useSyncExternalStore(subscribe, getRev, getRev);
}
