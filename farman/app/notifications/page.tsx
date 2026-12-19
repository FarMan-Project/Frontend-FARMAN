"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertOctagon, AlertTriangle, BellOff, CheckCheck, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { account } from "@/lib/i18n/messages/account";
import { common } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { useSession } from "@/lib/session";
import { call } from "@/lib/sync/engine";
import { formatTime, relativeDay, todayISO, addDays } from "@/lib/format";
import type { Notification } from "@/lib/domain/types";

type Filter = "all" | "critical" | "unread";
const rank = { critical: 0, warning: 1, info: 2 } as const;

export default function NotificationsPage() {
  const { m, lang } = useT(account);
  const n = m.notifications;
  const c = useT(common).m;
  const { ctx, session } = useSession();
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const data = useDb(
    (db) => {
      const list = db.notifications.filter((x) => x.userId === session?.userId && (!session?.organizationId || !x.organizationId || x.organizationId === session.organizationId));
      const alerts = new Map(db.alerts.map((a) => [a.id, a]));
      return { list, alerts };
    },
    [session],
  );
  if (!data) return null;
  const { list, alerts } = data;
  const filtered = list
    .filter((x) => (filter === "critical" ? x.severity === "critical" : filter === "unread" ? !x.read : true))
    .sort((a, b) => Number(a.read) - Number(b.read) || rank[a.severity] - rank[b.severity] || b.at.localeCompare(a.at));
  const today = todayISO();
  const yesterday = addDays(today, -1);
  const groups: { label: string; items: Notification[] }[] = [
    { label: n.today, items: filtered.filter((x) => x.at.slice(0, 10) >= today) },
    { label: n.yesterday, items: filtered.filter((x) => x.at.slice(0, 10) === yesterday) },
    { label: n.older, items: filtered.filter((x) => x.at.slice(0, 10) < yesterday) },
  ].filter((g) => g.items.length);

  const markRead = (ids: string[]) => call(ctx, { type: "notification.read", payload: { ids } }).catch(() => null);
  const icon = { critical: <AlertOctagon className="size-5 text-error" />, warning: <AlertTriangle className="size-5 text-warning" />, info: <Info className="size-5 text-primary" /> };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title={n.title}
        description={n.lead}
        actions={
          list.some((x) => !x.read) && (
            <Button variant="secondary" icon={<CheckCheck className="size-4" />} onClick={() => markRead(list.filter((x) => !x.read).map((x) => x.id))}>
              {n.markAll}
            </Button>
          )
        }
      />
      <Tabs
        value={filter}
        onChange={setFilter}
        className="mb-6"
        tabs={[
          { value: "all", label: n.all, count: list.length },
          { value: "critical", label: n.critical, count: list.filter((x) => x.severity === "critical").length },
          { value: "unread", label: n.unread, count: list.filter((x) => !x.read).length },
        ]}
      />
      {groups.length === 0 ? (
        <EmptyState icon={<BellOff className="size-6" />} title={n.empty} body={n.emptyHint} />
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.label}>
              <h2 className="mb-3 text-label-sm font-semibold uppercase tracking-[0.14em] text-on-surface-variant">{g.label}</h2>
              <ul className="space-y-2">
                {g.items.map((x) => {
                  const alert = x.alertId ? alerts.get(x.alertId) : undefined;
                  return (
                    <li key={x.id} className={cn("flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center", x.read ? "border-outline-variant bg-surface-lowest" : "border-outline bg-surface-low")}>
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="mt-0.5">{icon[x.severity]}</span>
                        <div className="min-w-0">
                          <p className={cn("text-body-lg", !x.read && "font-semibold")}>{lang === "fr" ? x.title : x.titleEn}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
                            <StatusPill tone={x.severity === "critical" ? "error" : x.severity === "warning" ? "warning" : "info"}>{c.severity[x.severity]}</StatusPill>
                            {alert && <StatusPill tone={alert.status === "resolved" ? "success" : "neutral"}>{n.alertStatus[alert.status]}</StatusPill>}
                            <span className="font-mono">
                              {relativeDay(x.at, lang)} · {formatTime(x.at)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                        {alert && alert.status === "active" && (
                          <Button
                            size="sm"
                            variant="tonal"
                            onClick={async () => {
                              await call(ctx, { type: "alert.acknowledge", payload: { alertId: alert.id } }).catch(() => null);
                              toast({ kind: "info", title: n.acknowledged });
                            }}
                          >
                            {n.acknowledge}
                          </Button>
                        )}
                        {!x.read && (
                          <Button size="sm" variant="ghost" onClick={() => markRead([x.id])}>
                            {n.markRead}
                          </Button>
                        )}
                        {x.href && (
                          <Link href={x.href} onClick={() => !x.read && markRead([x.id])} className="inline-flex h-9 items-center rounded border border-outline px-3 text-label-md font-semibold hover:bg-surface-low">
                            {n.open}
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
