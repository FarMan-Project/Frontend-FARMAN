"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloudOff, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";
import { useSession } from "@/lib/session";
import { flush } from "@/lib/sync/engine";
import { setForcedOffline, useForcedOffline, useOnline } from "@/lib/sync/network";
import { getPartition, partitionKey, useQueueRev } from "@/lib/sync/queue";

export function useSyncState() {
  const { ctx } = useSession();
  useQueueRev();
  const online = useOnline();
  const part = ctx.farmId && ctx.userId ? getPartition(partitionKey(ctx.farmId, ctx.userId)) : { ops: [] as ReturnType<typeof getPartition>["ops"], lastSuccess: undefined, preparedAt: undefined };
  const pending = part.ops.filter((o) => o.status === "pending" || o.status === "sending").length;
  const sending = part.ops.some((o) => o.status === "sending");
  const problems = part.ops.filter((o) => o.status === "conflict" || o.status === "rejected").length;
  return { online, pending, sending, problems, lastSuccess: part.lastSuccess, preparedAt: part.preparedAt, ops: part.ops };
}

/** Always-visible network and sync state (Pages §4). Never says "success" for offline saves. */
/** `iconOnPhone` : libellé masqué visuellement sous sm (reste lu par les lecteurs d'écran), pour les en-têtes étroits. */
export function SyncBadge({ queueHref, compact, iconOnPhone }: { queueHref: string; compact?: boolean; iconOnPhone?: boolean }) {
  const { m, f } = useT(common);
  const { ctx } = useSession();
  const { online, pending, sending, problems, lastSuccess } = useSyncState();
  const forced = useForcedOffline();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const state = !online ? "offline" : sending ? "syncing" : "online";
  const label = state === "offline" ? m.sync.offline : state === "syncing" ? m.sync.syncing : m.sync.online;
  const Icon = state === "offline" ? WifiOff : state === "syncing" ? RefreshCw : Wifi;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-full border text-label-sm font-semibold transition-app",
          iconOnPhone ? "px-2.5 sm:px-3" : "px-3",
          state === "offline" ? "border-warning bg-warning-container text-on-warning-container" : "border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-low",
        )}
      >
        <Icon className={cn("size-3.5", state === "syncing" && "animate-spin")} aria-hidden />
        <span className={cn(iconOnPhone && "sr-only sm:not-sr-only")}>{label}</span>
        {pending > 0 && <span className="rounded-full bg-tertiary px-1.5 font-mono text-on-tertiary">{pending}</span>}
        {problems > 0 && <span className="rounded-full bg-error px-1.5 font-mono text-on-error">!</span>}
        {!compact && pending === 0 && lastSuccess && <span className="hidden font-normal text-on-surface-variant lg:inline">· {formatTime(lastSuccess)}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-md border border-outline-variant bg-surface-lowest p-4 shadow-overlay">
          <p className="font-serif text-title-md">{label}</p>
          <p className="mt-1 text-body-md text-on-surface-variant">
            {pending === 0 ? (lastSuccess ? f(m.sync.synced, { time: formatTime(lastSuccess) }) : m.sync.never) : pending === 1 ? m.sync.pendingOne : f(m.sync.pending, { n: pending })}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                setForcedOffline(!forced);
                if (forced) setTimeout(() => void flush(ctx), 50);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded border border-outline text-label-md font-semibold transition-app hover:bg-surface-low"
            >
              {forced ? <Wifi className="size-4" /> : <CloudOff className="size-4" />}
              {forced ? m.sync.reconnect : m.sync.simulate}
            </button>
            <Link href={queueHref} onClick={() => setOpen(false)} className="inline-flex h-10 items-center justify-center rounded bg-surface-high text-label-md font-semibold transition-app hover:bg-surface-highest">
              {m.sync.queue}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
