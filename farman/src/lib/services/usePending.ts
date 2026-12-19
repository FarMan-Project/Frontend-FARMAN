"use client";

import { useSession } from "@/lib/session";
import { getPartition, partitionOf, useQueueRev } from "@/lib/sync/queue";
import type { QueuedOp } from "@/lib/sync/queue";

/** Operations of the current device partition (organization × agency × user). */
export function useQueue(): QueuedOp[] {
  const { ctx } = useSession();
  useQueueRev();
  const p = partitionOf(ctx);
  return p ? getPartition(p).ops : [];
}

export function usePendingJournal() {
  return useQueue().filter((o) => o.command.type === "journal.record" && (o.status === "pending" || o.status === "sending"));
}
