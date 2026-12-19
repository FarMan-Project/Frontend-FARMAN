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

/** Une file par organisation, agence et utilisateur : une saisie reste attachée au site où elle a été faite. */
export const partitionKey = (organizationId: string, agencyId: string, userId: string) => `${organizationId}:${agencyId}:${userId}`;

/** Partition du contexte courant, ou null s'il manque l'organisation, l'agence ou l'utilisateur. */
export const partitionOf = (ctx: { organizationId: string | null; agencyId?: string | null; userId: string | null }) =>
  ctx.organizationId && ctx.agencyId && ctx.userId ? partitionKey(ctx.organizationId, ctx.agencyId, ctx.userId) : null;

/**
 * Espace de noms v2 (FarMan v2, organisation › agence). Les files du MVP (`farman:queue:<ferme>:<utilisateur>`)
 * visaient des données simulées régénérées au passage à la v2 : elles sont laissées de côté, sans être relues.
 */
export const queueStorageKey = (p: string) => `farman:queue:v2:${p}`;

function emit(p: string) {
  rev++;
  void set(queueStorageKey(p), parts.get(p));
  listeners.forEach((l) => l());
}

export async function loadPartition(p: string): Promise<Partition> {
  if (loaded.has(p)) return parts.get(p)!;
  const stored = (await get<Partition>(queueStorageKey(p))) ?? { ops: [] };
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
