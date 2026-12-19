"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CloudDownload, HardDrive, WifiOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageSkeleton } from "@/components/ui/States";
import { useSyncState } from "@/components/shell/SyncBadge";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { useOrganizationData } from "@/lib/services/scope";
import { useSession } from "@/lib/session";
import { partitionOf, setPrepared } from "@/lib/sync/queue";
import { useOnline } from "@/lib/sync/network";
import { sleep } from "@/lib/mock/util";
import { formatDate, formatTime } from "@/lib/format";

const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} Mo`;

export default function PreparePage() {
  const { m, f } = useT(sup);
  const p = m.prepare;
  const { ctx } = useSession();
  const online = useOnline();
  const { preparedAt } = useSyncState();
  const [step, setStep] = useState(-1);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);
  useEffect(() => {
    void navigator.storage?.estimate?.().then((e) => setStorage({ usage: e.usage ?? 0, quota: e.quota ?? 1 }));
  }, [preparedAt]);
  const data = useOrganizationData((db, s) => {
    const batches = db.batches.filter((b) => s.penIds.includes(b.penId) && b.state !== "closed");
    const ids = new Set(batches.map((b) => b.id));
    return {
      assignments: s.penIds.length,
      referentials: db.lossCauses.filter((x) => x.organizationId === s.organizationId).length + db.units.filter((x) => x.organizationId === s.organizationId).length + db.categories.filter((x) => x.organizationId === s.organizationId).length,
      batches: batches.length,
      items: db.items.filter((x) => x.organizationId === s.organizationId && !x.archived).length,
      dues: db.healthDues.filter((d) => ids.has(d.batchId) && d.status === "expected").length,
    };
  });
  if (!data) return <PageSkeleton />;
  const rows = [
    { l: p.assignments, n: data.assignments },
    { l: p.referentials, n: data.referentials },
    { l: p.batches, n: data.batches },
    { l: p.items, n: data.items },
    { l: p.dues, n: data.dues },
  ];
  const run = async () => {
    for (let i = 0; i < rows.length; i++) {
      setStep(i);
      await sleep(320);
    }
    setStep(rows.length);
    const p = partitionOf(ctx);
    if (p) setPrepared(p);
  };
  const ratio = storage ? storage.usage / storage.quota : 0;
  return (
    <div className="space-y-5 lg:max-w-3xl">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{p.title}</h1>
        <p className="text-body-md text-on-surface-variant">{p.lead}</p>
      </header>
      <p className={cn("inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-label-md font-semibold", preparedAt ? "bg-success-container text-on-success-container" : "bg-surface-high")}>
        {preparedAt ? <CheckCircle2 className="size-4" /> : <CloudDownload className="size-4" />}
        {preparedAt ? f(p.freshness, { time: `${formatDate(preparedAt)} ${formatTime(preparedAt)}` }) : p.never}
      </p>
      <Card>
        <ul className="divide-y divide-outline-variant">
          {rows.map((r, i) => (
            <li key={r.l} className="flex min-h-16 items-center gap-3 px-5">
              <span className={cn("flex size-7 items-center justify-center rounded-full border", step > i || (step === -1 && preparedAt) ? "border-success bg-success text-on-success" : step === i ? "animate-pulse border-primary" : "border-outline-variant")}>
                {(step > i || (step === -1 && preparedAt)) && <CheckCircle2 className="size-4" />}
              </span>
              <span className="flex-1 text-body-lg">{r.l}</span>
              <span className="font-mono text-body-md text-on-surface-variant">{f(p.count, { n: r.n })}</span>
            </li>
          ))}
        </ul>
      </Card>
      {!online && (
        <p className="flex items-center gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <WifiOff className="size-4" /> {p.offline}
        </p>
      )}
      <Button size="lg" full disabled={!online || (step >= 0 && step < rows.length)} loading={step >= 0 && step < rows.length} icon={<CloudDownload className="size-4" />} onClick={run}>
        {step >= 0 && step < rows.length ? p.downloading : step === rows.length ? p.done : p.download}
      </Button>
      {storage && (
        <div className="rounded-md bg-surface-low p-4">
          <p className="flex items-center gap-2 text-body-md">
            <HardDrive className="size-4" /> {f(p.storage, { used: mb(storage.usage), quota: mb(storage.quota) })}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-highest">
            <div className={cn("h-full rounded-full", ratio > 0.8 ? "bg-error" : "bg-secondary")} style={{ width: `${Math.max(2, ratio * 100)}%` }} />
          </div>
          {ratio > 0.8 && <p className="mt-2 text-body-sm font-semibold text-error">{p.storageWarn}</p>}
        </div>
      )}
    </div>
  );
}
