"use client";

import { useSession } from "@/lib/session";
import { getPartition, partitionKey, useQueueRev } from "@/lib/sync/queue";
import type { QueuedOp } from "@/lib/sync/queue";

/** Operations of the current device partition (farm × user). */
export function useQueue(): QueuedOp[] {
  const { ctx } = useSession();
  useQueueRev();
  if (!ctx.farmId || !ctx.userId) return [];
  return getPartition(partitionKey(ctx.farmId, ctx.userId)).ops;
}

export function usePendingJournal() {
  return useQueue().filter((o) => o.command.type === "journal.record" && (o.status === "pending" || o.status === "sending"));
}
