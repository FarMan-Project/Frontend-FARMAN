"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { common } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { formatDate } from "@/lib/format";
import type { Organization, OrganizationStatus } from "@/lib/domain/types";
import { OrganizationStatusPill } from "@/components/data/FarmStatusPill";

const PAGE = 8;

export default function OrganizationsListPage() {
  const { m, f } = useT(admin);
  const l = m.list;
  const c = useT(common).m;
  const router = useRouter();
  const [status, setStatus] = useState<OrganizationStatus | "all">("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const organizations = useDb((db) => db.organizations);
  const rows = useMemo(
    () =>
      (organizations ?? [])
        .filter((x) => status === "all" || x.status === status)
        .filter((x) => !q.trim() || `${x.name} ${x.organisation} ${x.ownerContact} ${x.code}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => a.code.localeCompare(b.code)),
    [organizations, status, q],
  );
  if (!organizations) return <PageSkeleton />;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages - 1);
  const slice = rows.slice(current * PAGE, current * PAGE + PAGE);
  const count = (s: OrganizationStatus) => organizations.filter((x) => x.status === s).length;
  return (
    <div>
      <PageHeader
        title={l.title}
        description={l.lead}
        actions={
          <Button href="/admin/organisations/nouvelle" icon={<Plus className="size-4" />}>
            {m.dashboard.newOrganization}
          </Button>
        }
      />
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <Tabs
          value={status}
          onChange={(s) => {
            setStatus(s);
            setPage(0);
          }}
          tabs={[
            { value: "all", label: l.all, count: organizations.length },
            { value: "active", label: c.organizationStatus.active, count: count("active") },
            { value: "suspended", label: c.organizationStatus.suspended, count: count("suspended") },
            { value: "pending_owner", label: c.organizationStatus.pending_owner, count: count("pending_owner") },
          ]}
        />
        <label className="relative w-full lg:w-96">
          <span className="sr-only">{l.search}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder={l.search}
            className="h-11 w-full rounded border border-outline bg-surface-lowest pl-9 pr-3 text-body-md focus:border-primary focus:outline-none"
          />
        </label>
      </div>
      {slice.length === 0 ? (
        <EmptyState title={l.empty} />
      ) : (
        <ResponsiveTable<Organization>
          rows={slice}
          rowKey={(r) => r.id}
          onRowClick={(r) => router.push(`/admin/organisations/${r.id}`)}
          mobileTitle={(r) => r.name}
          columns={[
            { key: "name", header: l.organization, mobileHidden: true, cell: (r) => <span><span className="block font-semibold">{r.name}</span><span className="font-mono text-body-sm text-on-surface-variant">{r.code}</span></span> },
            { key: "org", header: l.organisation, cell: (r) => r.organisation },
            { key: "owner", header: l.owner, cell: (r) => <span className="font-mono text-body-sm">{r.ownerContact}</span> },
            { key: "status", header: l.status, cell: (r) => <OrganizationStatusPill status={r.status} /> },
            { key: "created", header: l.created, align: "right", cell: (r) => <span className="font-mono">{formatDate(r.createdAt)}</span> },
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
