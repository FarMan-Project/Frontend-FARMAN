"use client";

import Link from "next/link";
import { CalendarClock, ChevronRight, ClipboardPen, CloudDownload, Egg, HeartPulse, PackageOpen, Skull, Syringe } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill, type Tone } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { useScopedData } from "@/lib/services/scope";
import { usePendingJournal } from "@/lib/services/usePending";
import { lastEntryByPen } from "@/lib/services/selectors";
import { useSession } from "@/lib/session";
import { useSyncState } from "@/components/shell/SyncBadge";
import { addDays, formatAge, formatDate, formatNumber, formatTime, todayISO } from "@/lib/format";
import { ageInDays } from "@/lib/domain/rules";
import { findPen } from "@/lib/domain/spaces";

type PenStatus = "received" | "pending" | "due" | "late" | "sanitary";

export default function AgencyDay() {
  const { m, f, lang } = useT(sup);
  const d = m.day;
  const { user } = useSession();
  const pendingJ = usePendingJournal();
  const { preparedAt } = useSyncState();
  const today = todayISO();
  const data = useScopedData((db, s) => {
    const organization = db.organizations.find((x) => x.id === s.organizationId)!;
    const pens = s.penIds.map((id) => findPen(db, id)!).filter(Boolean);
    const rows = pens.map((p) => {
      const batches = db.batches.filter((b) => b.penId === p.id && b.state !== "closed" && b.state !== "planned");
      const last = lastEntryByPen(db, p.id);
      return { p, batches, last };
    });
    const batchIds = new Set(rows.flatMap((r) => r.batches.map((b) => b.id)));
    const dues = db.healthDues
      .filter((x) => batchIds.has(x.batchId) && x.status === "expected" && x.dueDate <= today)
      .map((x) => ({ x, batch: db.batches.find((b) => b.id === x.batchId)!, product: db.items.find((i) => i.id === x.productItemId)?.name }))
      .sort((a, z) => a.x.dueDate.localeCompare(z.x.dueDate));
    const chicks = db.chickReceipts.filter((x) => x.organizationId === s.organizationId && !x.installedBatchId).reduce((n, x) => n + x.quantity, 0);
    return { organization, rows, dues, chicks };
  });
  if (!data) return <PageSkeleton />;
  const lateLimit = addDays(today, -data.organization.settings.lateEntryDays);
  const pendingPens = new Set(pendingJ.filter((o) => o.command.type === "journal.record" && o.command.payload.activityDate === today).map((o) => (o.command.type === "journal.record" ? o.command.payload.penId : "")));
  const statusOf = (r: (typeof data.rows)[number]): PenStatus => {
    if (r.p.state === "sanitary_break") return "sanitary";
    if (r.last === today) return "received";
    if (pendingPens.has(r.p.id)) return "pending";
    if (r.batches.length && (!r.last || r.last < lateLimit)) return "late";
    return "due";
  };
  const tone: Record<PenStatus, Tone> = { received: "success", pending: "pending", due: "neutral", late: "warning", sanitary: "info" };
  const label: Record<PenStatus, string> = { received: d.received, pending: d.pending, due: d.due, late: d.late, sanitary: d.sanitary };
  const expected = data.rows.filter((r) => r.p.state !== "sanitary_break" && r.batches.length);
  const done = expected.filter((r) => ["received", "pending"].includes(statusOf(r))).length;
  const first = user?.name.split(" ")[0] ?? "";

  return (
    <div className="space-y-6">
      <header>
        <p className="text-body-lg text-on-surface-variant">{f(d.hello, { name: first })}</p>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{d.title}</h1>
        <p className="mt-1 font-mono text-body-md text-on-surface-variant">
          {formatDate(today)} · {f(d.summary, { done, total: expected.length })}
        </p>
        <Link href="/agence/preparation" className={cn("mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-label-md font-semibold", preparedAt ? "bg-success-container text-on-success-container" : "bg-surface-high text-on-surface")}>
          <CloudDownload className="size-4" />
          {preparedAt ? f(d.prepared, { time: formatTime(preparedAt) }) : d.notPrepared}
          {!preparedAt && <span className="underline">{d.prepare}</span>}
        </Link>
      </header>

      {data.chicks > 0 && (
        <Link href="/agence/lots/installer" className="flex items-center gap-3 rounded-md border border-tertiary/40 bg-tertiary-container px-4 py-4 text-on-tertiary-container">
          <PackageOpen className="size-6 shrink-0" />
          <span className="flex-1 font-semibold">{f(d.chicks, { n: formatNumber(data.chicks, lang) })}</span>
          <span className="inline-flex h-11 items-center rounded bg-tertiary px-4 font-semibold text-on-tertiary">{d.install}</span>
        </Link>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        {data.rows.length === 0 ? (
          <EmptyState title={d.noPens} body={d.noPensHint} />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {data.rows.map((r) => {
              const st = statusOf(r);
              return (
                <li key={r.p.id}>
                  <div className={cn("flex h-full flex-col justify-between rounded-md border bg-surface-lowest", st === "late" ? "border-warning" : "border-outline-variant")}>
                    <Link href={`/agence/enclos/${r.p.id}`} className="flex items-center gap-3 px-4 pt-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-headline-sm">{r.p.name}</p>
                        <p className="text-body-md text-on-surface-variant">
                          {r.batches.length ? r.batches.map((b) => `${b.code} · ${formatAge(ageInDays(b.hatchDate, today), lang)} · ${formatNumber(b.currentCount, lang)}`).join(" / ") : "—"}
                        </p>
                      </div>
                      <StatusPill tone={tone[st]}>{label[st]}</StatusPill>
                      <ChevronRight className="size-5 text-on-surface-variant" />
                    </Link>
                    <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
                      <span className="text-body-sm text-on-surface-variant">{st === "sanitary" ? d.excluded : r.last ? f(d.lastEntry, { date: formatDate(r.last) }) : d.none}</span>
                      {st !== "sanitary" && r.batches.length > 0 && (
                        <Button href={`/agence/journal?enclos=${r.p.id}`} size="lg" variant={st === "received" ? "secondary" : "primary"} icon={<ClipboardPen className="size-4" />}>
                          {d.enter}
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="space-y-6">
          <section>
            <h2 className="mb-3 flex items-center gap-2 font-serif text-headline-sm">
              <CalendarClock className="size-5 text-terracotta" /> {d.health}
            </h2>
            {data.dues.length === 0 ? (
              <p className="rounded-md bg-surface-low px-4 py-4 text-body-lg text-on-surface-variant">{d.healthNone}</p>
            ) : (
              <ul className="space-y-2">
                {data.dues.map(({ x, batch, product }) => {
                  const late = x.dueDate < today;
                  return (
                    <li key={x.id} className={cn("flex flex-wrap items-center gap-3 rounded-md border px-4 py-3", late ? "border-error/40 bg-error-container/40" : "border-outline-variant bg-surface-lowest")}>
                      <Syringe className={cn("size-5 shrink-0", late ? "text-error" : "text-terracotta")} />
                      <div className="min-w-48 flex-1">
                        <p className="font-semibold">{x.label}</p>
                        <p className="text-body-sm text-on-surface-variant">
                          <span className="font-mono">{batch.code}</span> · {product} · {late ? f(d.healthLate, { date: formatDate(x.dueDate) }) : d.healthToday}
                        </p>
                      </div>
                      <Button href={`/agence/sante/acte?lot=${batch.id}&echeance=${x.id}`} size="lg" variant={late ? "danger" : "tonal"}>
                        {d.record}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-serif text-headline-sm">{d.quick}</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/agence/journal", icon: <ClipboardPen className="size-6" />, label: d.qJournal },
                { href: "/agence/sante/acte", icon: <HeartPulse className="size-6" />, label: d.qHealth },
                { href: "/agence/pertes/nouvelle", icon: <Skull className="size-6" />, label: d.qLoss },
                { href: "/agence/lots/installer", icon: <Egg className="size-6" />, label: d.qInstall },
              ].map((a) => (
                <Link key={a.href} href={a.href} className="flex min-h-24 flex-col justify-between rounded-md border border-outline-variant bg-surface-lowest p-4 transition-app hover:border-outline active:bg-surface-low">
                  <span className="text-terracotta">{a.icon}</span>
                  <span className="text-label-lg font-semibold">{a.label}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
