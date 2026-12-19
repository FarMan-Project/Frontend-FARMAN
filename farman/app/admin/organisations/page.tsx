"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { common } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { formatDate } from "@/lib/format";
import { STATUS_RANK } from "@/lib/domain/organizationLifecycle";
import type { Organization, OrganizationStatus } from "@/lib/domain/types";
import { OrganizationStatusPill } from "@/components/data/OrganizationStatusPill";
import { OrganizationActions } from "@/components/admin/OrganizationActions";

const PAGE = 8;
const STATUSES: OrganizationStatus[] = ["pending", "active", "suspended", "rejected", "closed"];
type Sort = "status" | "recent" | "name" | "code";

const SORTERS: Record<Sort, (a: Organization, b: Organization) => number> = {
  status: (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status] || b.createdAt.localeCompare(a.createdAt),
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt),
  name: (a, b) => a.name.localeCompare(b.name, "fr"),
  code: (a, b) => a.code.localeCompare(b.code),
};

export default function OrganizationsListPage() {
  const { m, f } = useT(admin);
  const l = m.list;
  const c = useT(common).m;
  const [status, setStatus] = useState<OrganizationStatus | "all">("all");
  const [sort, setSort] = useState<Sort>("status");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const organizations = useDb((db) => db.organizations);
  const rows = useMemo(
    () =>
      (organizations ?? [])
        .filter((x) => status === "all" || x.status === status)
        .filter((x) => !q.trim() || `${x.name} ${x.longName} ${x.ownerContact} ${x.code}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort(SORTERS[sort]),
    [organizations, status, q, sort],
  );
  if (!organizations) return <PageSkeleton />;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const slice = rows.slice(current * PAGE, current * PAGE + PAGE);
  const count = (s: OrganizationStatus) => organizations.filter((x) => x.status === s).length;
  const reset = () => setPage(0);
  return (
    <div>
      <PageHeader title={l.title} description={l.lead} />
      <div className="mb-5 space-y-4">
        <Tabs
          value={status}
          onChange={(s) => (setStatus(s), reset())}
          tabs={[{ value: "all" as const, label: l.all, count: organizations.length }, ...STATUSES.map((s) => ({ value: s, label: c.organizationStatus[s], count: count(s) }))]}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative w-full sm:max-w-md">
            <span className="sr-only">{l.search}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
            <input
              value={q}
              onChange={(e) => (setQ(e.target.value), reset())}
              placeholder={l.search}
              className="h-11 w-full rounded border border-outline bg-surface-lowest pl-9 pr-3 text-body-md focus:border-primary focus:outline-none"
            />
          </label>
          <Select aria-label={l.sort} value={sort} onChange={(e) => (setSort(e.target.value as Sort), reset())} className="sm:w-64">
            {(Object.keys(SORTERS) as Sort[]).map((s) => (
              <option key={s} value={s}>
                {l.sort} : {l.sorts[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {slice.length === 0 ? (
        <EmptyState title={l.empty} />
      ) : (
        <ResponsiveTable<Organization>
          rows={slice}
          rowKey={(r) => r.id}
          caption={l.title}
          mobileTitle={(r) => (
            <Link href={`/admin/organisations/${r.id}`} className="hover:underline">
              {r.name}
            </Link>
          )}
          columns={[
            {
              key: "name",
              header: l.organization,
              mobileHidden: true,
              cell: (r) => (
                <Link href={`/admin/organisations/${r.id}`} className="group block">
                  <span className="block font-semibold group-hover:underline">{r.name}</span>
                  <span className="font-mono text-body-sm text-on-surface-variant">{r.code}</span>
                </Link>
              ),
            },
            { key: "org", header: l.longName, cell: (r) => r.longName },
            { key: "owner", header: l.owner, cell: (r) => <span className="font-mono text-body-sm">{r.ownerContact}</span> },
            { key: "status", header: l.status, cell: (r) => <OrganizationStatusPill status={r.status} /> },
            { key: "created", header: l.created, cell: (r) => <span className="font-mono">{formatDate(r.createdAt)}</span> },
            { key: "actions", header: l.actions, cell: (r) => <OrganizationActions organization={r} compact viewHref={`/admin/organisations/${r.id}`} /> },
          ]}
        />
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-body-sm text-on-surface-variant">{f(l.page, { n: current + 1, total: pages })}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={current === 0} onClick={() => setPage(current - 1)}>
              {l.prev}
            </Button>
            <Button size="sm" variant="secondary" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
              {l.next}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
