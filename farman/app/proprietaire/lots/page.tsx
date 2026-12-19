"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Amount } from "@/components/data/Amount";
import { batchStateTone } from "@/components/lots/LotDetail";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { batchCosts } from "@/lib/services/selectors";
import { ageInDays } from "@/lib/domain/rules";
import { formatAge, formatNumber, todayISO } from "@/lib/format";
import type { BatchState } from "@/lib/domain/types";
import { textIn } from "@/lib/domain/profiles";
import { findPen } from "@/lib/domain/spaces";

const PAGE = 10;

export default function LotsPage() {
  const { m, f, lang } = useT(owner);
  const l = m.lots;
  const c = useT(common).m;
  const router = useRouter();
  const [q, setQ] = useState("");
  const [voc, setVoc] = useState<string>("all");
  const [state, setState] = useState<BatchState | "all">("all");
  const [page, setPage] = useState(0);
  const data = useScopedData((db, s) =>
    db.batches
      .filter((b) => b.organizationId === s.organizationId)
      .map((b) => {
        const costs = batchCosts(db, b);
        return {
          b,
          pen: findPen(db, b.penId)?.name ?? "—",
          profile: db.profiles.find((x) => x.id === b.profileId),
          cat: db.categories.find((x) => x.id === b.categoryId)?.name ?? "—",
          result: costs.sales - costs.inputs - (costs.purchase ?? 0),
        };
      }),
  );
  // Filtre : les profils activés et ceux des lots déjà installés.
  const profiles = useScopedData((db, s) => db.profiles.filter((x) => x.organizationId === s.organizationId && (x.enabled || db.batches.some((b) => b.profileId === x.id))));
  const rows = useMemo(
    () =>
      (data ?? [])
        .filter((r) => (voc === "all" || r.b.profileId === voc) && (state === "all" || r.b.state === state))
        .filter((r) => !q.trim() || `${r.b.code} ${r.b.name}`.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, z) => a.b.code.localeCompare(z.b.code)),
    [data, voc, state, q],
  );
  if (!data) return <PageSkeleton />;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const today = todayISO();
  return (
    <div>
      <PageHeader title={l.title} description={l.lead} />
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <label className="relative">
          <span className="sr-only">{l.search}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
          <input value={q} onChange={(e) => (setQ(e.target.value), setPage(0))} placeholder={l.search} className="h-12 w-full rounded border border-outline bg-surface-lowest pl-9 pr-3 focus:border-primary focus:outline-none" />
        </label>
        <Select value={voc} onChange={(e) => (setVoc(e.target.value), setPage(0))} aria-label={m.spaces.profile}>
          <option value="all">{l.allProfiles}</option>
          {(profiles ?? []).map((x) => (
            <option key={x.id} value={x.id}>
              {textIn(x.name, lang)}
            </option>
          ))}
        </Select>
        <Select value={state} onChange={(e) => (setState(e.target.value as BatchState | "all"), setPage(0))} aria-label={l.state}>
          <option value="all">{l.allStates}</option>
          {(["planned", "installed", "in_production", "exiting", "closed"] as BatchState[]).map((s) => (
            <option key={s} value={s}>
              {c.batchState[s]}
            </option>
          ))}
        </Select>
      </div>
      {rows.length === 0 ? (
        <EmptyState title={l.empty} />
      ) : (
        <ResponsiveTable
          rows={rows.slice(cur * PAGE, cur * PAGE + PAGE)}
          rowKey={(r) => r.b.id}
          onRowClick={(r) => router.push(`/proprietaire/lots/${r.b.id}`)}
          mobileTitle={(r) => (
            <span className="flex items-center justify-between gap-2">
              <span>
                <span className="block font-mono text-label-md text-on-surface-variant">{r.b.code}</span>
                {r.b.name}
              </span>
              <StatusPill tone={batchStateTone(r.b.state)}>{c.batchState[r.b.state]}</StatusPill>
            </span>
          )}
          columns={[
            { key: "code", header: l.code, mobileHidden: true, cell: (r) => <span><span className="block whitespace-nowrap font-mono font-semibold">{r.b.code}</span><span className="text-body-sm text-on-surface-variant">{r.b.name}</span></span> },
            { key: "voc", header: m.spaces.profile, cell: (r) => (r.profile ? textIn(r.profile.name, lang) : "—") },
            { key: "age", header: l.age, cell: (r) => <span className="font-mono">{formatAge(ageInDays(r.b.hatchDate, today), lang)}</span> },
            { key: "hc", header: l.headcount, align: "right", cell: (r) => <span className="font-mono">{formatNumber(r.b.currentCount, lang)}</span> },
            { key: "cat", header: l.category, cell: (r) => r.cat },
            { key: "pen", header: l.pen, cell: (r) => r.pen },
            { key: "state", header: l.state, mobileHidden: true, cell: (r) => <StatusPill tone={batchStateTone(r.b.state)}>{c.batchState[r.b.state]}</StatusPill> },
            {
              key: "res",
              header: l.result,
              align: "right",
              cell: (r) => (r.b.purchaseCost === null ? <StatusPill tone="warning">{l.costMissing}</StatusPill> : <span className="inline-flex items-center gap-1"><Amount value={r.result} signed /> <span className="text-label-sm text-on-surface-variant">{c.states.provisional}</span></span>),
            },
          ]}
        />
      )}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-body-sm text-on-surface-variant">{f(l.page, { n: cur + 1, total: pages })}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" disabled={cur === 0} onClick={() => setPage(cur - 1)}>
              ←
            </Button>
            <Button size="sm" variant="secondary" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>
              →
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
