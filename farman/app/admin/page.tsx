"use client";

import Link from "next/link";
import { useState } from "react";
import { Activity, Building2, CircleCheck, Clock, ListChecks, Mail, PauseCircle, ShieldAlert, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { OrganizationStatusPill } from "@/components/data/OrganizationStatusPill";
import { PageSkeleton } from "@/components/ui/States";
import { Bars } from "@/components/data/Charts";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { useDb } from "@/lib/mock/db";
import { formatDate, formatTime, todayISO, addDays } from "@/lib/format";

export default function AdminDashboard() {
  const { m, lang } = useT(admin);
  // Heure de référence figée au montage (les états de dépendance sont simulés).
  const [now] = useState(() => Date.now());
  const d = m.dashboard;
  // Metadata only: the platform view never reads organization-scoped farming collections (R1).
  const data = useDb((db) => ({ organizations: db.organizations, requests: db.contactRequests, owners: db.users }));
  if (!data) return <PageSkeleton />;
  const { organizations, requests } = data;
  const since = addDays(todayISO(), -30);
  const months = Array.from({ length: 6 }, (_, i) => {
    const dt = new Date();
    dt.setMonth(dt.getMonth() - (5 - i), 1);
    const key = dt.toISOString().slice(0, 7);
    return { date: dt.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { month: "short" }), count: organizations.filter((f) => f.createdAt.slice(0, 7) === key).length };
  });
  const pending = organizations.filter((f) => f.status === "pending").length;
  const kpis = [
    { label: d.active, value: organizations.filter((f) => f.status === "active").length, icon: <CircleCheck className="size-5" />, tone: "bg-success-container text-on-success-container" },
    { label: d.suspended, value: organizations.filter((f) => f.status === "suspended").length, icon: <PauseCircle className="size-5" />, tone: "bg-error-container text-on-error-container" },
    { label: d.pending, value: pending, icon: <Clock className="size-5" />, tone: "bg-warning-container text-on-warning-container" },
    { label: d.recent, value: organizations.filter((f) => f.createdAt.slice(0, 10) >= since).length, icon: <Sparkles className="size-5" />, tone: "bg-primary-container text-on-primary-container" },
  ];
  const deps = [d.core, d.inventory, d.notifications];
  return (
    <div>
      <PageHeader
        title={d.title}
        description={d.lead}
        actions={
          <Button href="/admin/organisations" icon={<ListChecks className="size-4" />}>
            {d.review} ({pending})
          </Button>
        }
      />
      <p className="mb-6 flex items-start gap-2 rounded-md bg-surface-low px-4 py-3 text-body-md text-on-surface-variant">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" /> {d.noFarmingData}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <span className={`flex size-10 items-center justify-center rounded ${k.tone}`}>{k.icon}</span>
            <p className="mt-4 text-label-md font-semibold text-on-surface-variant">{k.label}</p>
            <p className="font-mono text-display-lg">{k.value}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader title={d.creations} />
          <div className="p-4">
            <Bars data={months} dataKey="count" name={d.creations} xKey="date" color="var(--c-terracotta)" />
          </div>
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader title={d.dependencies} />
          <ul className="divide-y divide-outline-variant">
            {deps.map((dep, i) => (
              <li key={dep} className="flex items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="flex items-center gap-2 font-semibold">
                    <Activity className="size-4 text-success" /> {dep}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    {d.lastSuccess} {formatTime(new Date(now - (i + 1) * 47000).toISOString())} · <span className="italic">{d.simulated}</span>
                  </p>
                </div>
                <StatusPill tone="success">{d.operational}</StatusPill>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="lg:col-span-7">
          <CardHeader
            title={d.recentOrganizations}
            action={
              <Link href="/admin/organisations" className="text-label-md font-semibold text-primary hover:underline">
                {d.seeAll}
              </Link>
            }
          />
          <ul className="divide-y divide-outline-variant">
            {[...organizations]
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
              .slice(0, 5)
              .map((f) => (
                <li key={f.id}>
                  <Link href={`/admin/organisations/${f.id}`} className="flex items-center gap-3 px-5 py-3.5 transition-app hover:bg-surface-low">
                    <Building2 className="size-5 text-on-surface-variant" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{f.name}</span>
                      <span className="block font-mono text-body-sm text-on-surface-variant">
                        {f.code} · {formatDate(f.createdAt)}
                      </span>
                    </span>
                    <OrganizationStatusPill status={f.status} />
                  </Link>
                </li>
              ))}
          </ul>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader title={d.requests} />
          <ul className="divide-y divide-outline-variant">
            {[...requests]
              .sort((a, b) => b.at.localeCompare(a.at))
              .slice(0, 4)
              .map((r) => (
                <li key={r.id} className="px-5 py-3.5">
                  <p className="flex items-center gap-2 font-semibold">
                    <Mail className="size-4 text-terracotta" /> {r.name}
                    <span className="ml-auto font-mono text-body-sm font-normal text-on-surface-variant">{formatDate(r.at)}</span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-body-md text-on-surface-variant">
                    {r.organization} · {r.message}
                  </p>
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
