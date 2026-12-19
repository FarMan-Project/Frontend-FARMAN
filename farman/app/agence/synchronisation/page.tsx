"use client";

import { useState } from "react";
import { ChevronDown, RefreshCw, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/States";
import { StatusPill, type Tone } from "@/components/ui/StatusPill";
import { useSyncState } from "@/components/shell/SyncBadge";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useSession } from "@/lib/session";
import { flush } from "@/lib/sync/engine";
import { formatDate, formatTime } from "@/lib/format";
import type { OpStatus } from "@/lib/sync/queue";
import { useDb } from "@/lib/mock/db";
import { textIn } from "@/lib/domain/profiles";

export default function SyncQueuePage() {
  const { m, f, lang } = useT(sup);
  const q = m.queue;
  const c = useT(common).m;
  const { ctx } = useSession();
  const { ops, online, lastSuccess } = useSyncState();
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const profiles = useDb((d) => d.profiles) ?? [];
  const count = (s: OpStatus[]) => ops.filter((o) => s.includes(o.status)).length;
  const tone: Record<OpStatus, Tone> = { pending: "pending", sending: "info", confirmed: "success", conflict: "warning", rejected: "error" };
  const describe = (o: (typeof ops)[number]) => {
    const cmd = o.command;
    if (cmd.type === "journal.record") {
      const measure = cmd.payload.measureCode && profiles.flatMap((p) => p.measures).find((x) => x.code === cmd.payload.measureCode);
      return `${measure ? textIn(measure.label, lang) : c.journalType[cmd.payload.type]} · ${formatDate(cmd.payload.activityDate)}`;
    }
    if (cmd.type === "loss.declare") return `${c.lossType[cmd.payload.lossType]} · ${cmd.payload.quantity}`;
    if (cmd.type === "batch.install") {
      const profile = profiles.find((p) => p.id === cmd.payload.profileId);
      return `${cmd.payload.count} · ${profile ? textIn(profile.name, lang) : ""}`;
    }
    if (cmd.type === "health.act") return formatDate(cmd.payload.activityDate);
    return "";
  };
  // Version the client based its change on, when the command carries one.
  const versionOf = (o: (typeof ops)[number]) => {
    const p = o.command.payload as { version?: number };
    return typeof p.version === "number" ? p.version : undefined;
  };
  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{q.title}</h1>
        <p className="text-body-md text-on-surface-variant">{q.lead}</p>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { l: q.pending, n: count(["pending", "sending"]), t: "pending" as Tone },
          { l: q.confirmed, n: count(["confirmed"]), t: "success" as Tone },
          { l: q.conflict, n: count(["conflict"]), t: "warning" as Tone },
          { l: q.rejected, n: count(["rejected"]), t: "error" as Tone },
        ].map((x) => (
          <Card key={x.l} className="p-4">
            <StatusPill tone={x.t}>{x.l}</StatusPill>
            <p className="mt-2 font-mono text-headline-lg">{x.n}</p>
          </Card>
        ))}
      </div>
      <p className="text-body-md text-on-surface-variant">{lastSuccess ? f(q.lastSuccess, { time: `${formatDate(lastSuccess)} ${formatTime(lastSuccess)}` }) : q.never}</p>
      {!online && (
        <p className="flex items-center gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <WifiOff className="size-4" /> {q.offline}
        </p>
      )}
      <Button
        size="lg"
        full
        disabled={!online}
        loading={busy}
        icon={<RefreshCw className="size-4" />}
        onClick={async () => {
          setBusy(true);
          await flush(ctx);
          setBusy(false);
        }}
      >
        {q.syncNow}
      </Button>
      {ops.length === 0 ? (
        <EmptyState title={q.empty} />
      ) : (
        <ul className="space-y-2">
          {[...ops]
            .sort((a, z) => z.createdAt.localeCompare(a.createdAt))
            .map((o) => (
              <li key={o.operationId} className="rounded-md border border-outline-variant bg-surface-lowest">
                <button type="button" aria-expanded={open === o.operationId} onClick={() => setOpen(open === o.operationId ? null : o.operationId)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left">
                  <span className="flex-1">
                    <span className="block font-semibold">
                      {q.types[o.command.type as keyof typeof q.types] ?? o.command.type} · {describe(o)}
                    </span>
                    <span className="block font-mono text-body-sm text-on-surface-variant">{f(q.created, { date: formatDate(o.createdAt), time: formatTime(o.createdAt) })}</span>
                  </span>
                  <StatusPill tone={tone[o.status]}>{c.sync.status[o.status]}</StatusPill>
                  <ChevronDown className={cn("size-4 transition-transform", open === o.operationId && "rotate-180")} />
                </button>
                {open === o.operationId && (
                  <div className="border-t border-outline-variant px-4 py-3 text-body-md">
                    <p className="font-mono text-body-sm text-on-surface-variant">operationId {o.operationId}</p>
                    {o.result?.message && (
                      <p className="mt-1">
                        {q.reason} : {errorText(c.errors, o.result.message)}
                      </p>
                    )}
                    {o.result?.anomaly && <p className="mt-1 text-warning">{m.journal.anomaly}</p>}
                    {o.status === "conflict" && o.result && (
                      <div className="mt-3 rounded border border-warning/40 bg-warning-container/40 p-3">
                        <p className="text-label-md font-semibold">{q.compare}</p>
                        <dl className="mt-2 grid gap-3 sm:grid-cols-2">
                          <div>
                            <dt className="text-label-sm uppercase tracking-[0.12em] text-on-surface-variant">{q.mine}</dt>
                            <dd>
                              {f(q.mineBody, { date: formatDate(o.createdAt), time: formatTime(o.createdAt) })}
                              {versionOf(o) !== undefined && ` · ${f(q.version, { n: versionOf(o)! })}`}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-label-sm uppercase tracking-[0.12em] text-on-surface-variant">{q.server}</dt>
                            <dd>
                              {o.result.serverVersion !== undefined
                                ? f(q.version, { n: o.result.serverVersion })
                                : o.result.serverRecordedAt
                                  ? f(q.serverOther, { date: formatDate(o.result.serverRecordedAt), time: formatTime(o.result.serverRecordedAt) })
                                  : q.serverOtherUndated}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}
                    {(o.status === "conflict" || o.status === "rejected") && <p className="mt-1 text-on-surface-variant">{q.arbitration}</p>}
                  </div>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
