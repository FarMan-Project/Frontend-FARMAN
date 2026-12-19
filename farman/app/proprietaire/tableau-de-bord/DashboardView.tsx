"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { AlertOctagon, AlertTriangle, CloudAlert, Egg, Gauge, HandCoins, PackagePlus, Skull, TrendingUp, Users, Wheat } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { Amount } from "@/components/data/Amount";
import { Bars, OccupancyBar, TrendArea, TrendLines } from "@/components/data/Charts";
import { ExplainedMetric } from "@/components/data/ExplainedMetric";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { account } from "@/lib/i18n/messages/account";
import { useScopedData } from "@/lib/services/scope";
import { activeBatches, dailySeries, lastEntryByPen } from "@/lib/services/selectors";
import { useCommand } from "@/lib/services/useCommand";
import { indicator, meanWeightG } from "@/lib/domain/metrics";
import { penOccupancy } from "@/lib/domain/rules";
import { ancestorsOf, groupsOf, pensOf } from "@/lib/domain/spaces";
import { addDays, formatDate, formatMoney, formatNumber, formatTime, todayISO } from "@/lib/format";
import { useUrlFilters } from "@/lib/useUrlFilters";

export function DashboardView() {
  const { m, f, lang } = useT(owner);
  const d = m.dashboard;
  const c = useT(common).m;
  const acc = useT(account).m;
  const { run } = useCommand();
  const toast = useToast();
  // Filters live in the URL (shareable, survive a reload).
  const [filters, setFilters] = useUrlFilters({ agence: "all", ligne: "all", enclos: "all", lot: "all", jours: "30" });
  const { agence: agencyFilter, ligne: lineId, enclos: penId, lot: batchId } = filters;
  const days = [7, 14, 30, 45].includes(Number(filters.jours)) ? Number(filters.jours) : 30;
  const today = todayISO();

  const data = useScopedData(
    (db, s) => {
      const organization = db.organizations.find((x) => x.id === s.organizationId)!;
      // 3.7 : vue consolidée de toutes les agences, ou d'une seule ; un id inconnu revient à « toutes ».
      const agencies = db.agencies.filter((a) => s.agencyIds.includes(a.id)).sort((a, z) => Number(z.isHeadquarter) - Number(a.isHeadquarter) || a.name.localeCompare(z.name, "fr"));
      const agencyId = agencies.some((a) => a.id === agencyFilter) ? agencyFilter : "all";
      const inAgency = (id: string | undefined) => agencyId === "all" || id === agencyId;
      const lines = groupsOf(db, s.organizationId).filter((g) => g.spaceType === "line" && g.active && inAgency(g.agencyId));
      const allPens = pensOf(db, s.organizationId)
        .filter((p) => p.active && inAgency(p.agencyId))
        .map((p) => ({ p, lines: ancestorsOf(db, p).map((a) => a.id) }));
      const scopePens = allPens.filter((x) => (lineId === "all" || x.lines.includes(lineId)) && (penId === "all" || x.p.id === penId)).map((x) => x.p);
      const penSet = new Set(scopePens.map((p) => p.id));
      const batchOptions = activeBatches(db, s.organizationId).filter((b) => penSet.has(b.penId));
      // An unknown or out-of-scope batch id falls back to "all".
      const selected = batchOptions.find((b) => b.id === batchId);
      const batches = selected ? [selected] : batchOptions;
      const pens = selected ? scopePens.filter((p) => p.id === selected.penId) : scopePens;
      const ids = new Set(batches.map((b) => b.id));
      const since = addDays(today, -(days - 1));
      const journal = db.journal.filter((j) => ids.has(j.batchId));
      const periodJ = journal.filter((j) => j.activityDate >= since);
      // Ponte : dernier jour avec une collecte, pour les lots dont le profil suit le taux de ponte.
      const profileOf = (b: (typeof batches)[number]) => db.profiles.find((x) => x.id === b.profileId);
      const layers = batches.filter((b) => profileOf(b)?.indicators.includes("laying_rate") && b.state === "in_production");
      const layerIds = new Set(layers.map((b) => b.id));
      const eggDates = journal.filter((j) => j.type === "eggs" && layerIds.has(j.batchId)).map((j) => j.activityDate).sort();
      const lastEggDay = eggDates[eggDates.length - 1] ?? null;
      const eggsLast = lastEggDay ? journal.filter((j) => j.type === "eggs" && j.activityDate === lastEggDay && layerIds.has(j.batchId)).reduce((x, j) => x + (j.eggsTotal ?? 0), 0) : null;
      const hens = layers.reduce((x, b) => x + b.currentCount, 0);
      const deadPeriod = periodJ.filter((j) => j.type === "mortality").reduce((x, j) => x + (j.mortality ?? 0), 0);
      const initial = batches.reduce((x, b) => x + b.initialCount, 0);
      const feedDates = journal.filter((j) => j.type === "feed").map((j) => j.activityDate).sort();
      const lastFeedDay = feedDates[feedDates.length - 1] ?? null;
      const feedLast = lastFeedDay ? journal.filter((j) => j.type === "feed" && j.activityDate === lastFeedDay).reduce((x, j) => x + (j.feedKg ?? 0), 0) : null;
      const fedBatches = lastFeedDay ? new Set(journal.filter((j) => j.type === "feed" && j.activityDate === lastFeedDay).map((j) => j.batchId)) : new Set();
      const fedBirds = batches.filter((b) => fedBatches.has(b.id)).reduce((x, b) => x + b.currentCount, 0);
      // Indice de consommation moyen des lots de volaille qui le suivent (on ne mélange pas les espèces).
      const broilers = batches.filter((b) => profileOf(b)?.species === "poultry" && profileOf(b)?.indicators.includes("fcr"));
      const fcrs = broilers.map((b) => indicator("fcr", { batch: b, journal: db.journal, profile: profileOf(b)!, date: today })).filter((x): x is number => x !== null);
      // Filtered view: only sales linked to the batches in scope (output-stock sales have no batch).
      const scoped = lineId !== "all" || penId !== "all" || !!selected;
      const revenue = db.sales.filter((x) => x.organizationId === s.organizationId && x.activityDate >= since && inAgency(x.agencyId) && (!scoped || (!!x.batchId && ids.has(x.batchId)))).reduce((x, y) => x + y.total, 0);
      const inputs = db.movements.filter((mv) => mv.organizationId === s.organizationId && mv.type === "consumption" && mv.activityDate >= since && inAgency(mv.agencyId) && (!mv.batchId || ids.has(mv.batchId))).reduce((x, mv) => x + -mv.quantity * mv.unitCost, 0);
      const subjectAgency = (type: string, id: string) => (type === "pen" ? allPens.find((x) => x.p.id === id)?.p.agencyId : type === "batch" ? db.batches.find((b) => b.id === id)?.agencyId : undefined);
      const eggSeries = dailySeries(journal.filter((j) => j.type === "eggs"), days, (e) => e.reduce((x, j) => x + (j.eggsTotal ?? 0), 0), today);
      const mortSeries = dailySeries(journal.filter((j) => j.type === "mortality"), days, (e) => e.reduce((x, j) => x + (j.mortality ?? 0), 0), today).map((r) => ({ ...r, value: r.value ?? 0 }));
      const weightBatch = broilers.sort((a, z) => z.currentCount - a.currentCount)[0];
      const weightCat = weightBatch ? db.categories.find((x) => x.id === weightBatch.categoryId) : undefined;
      const weightSeries = weightBatch ? journal.filter((j) => j.batchId === weightBatch.id && j.type === "weighing").sort((a, z) => a.activityDate.localeCompare(z.activityDate)).map((j) => ({ date: j.activityDate, mean: meanWeightG(j), max: weightCat?.maxWeightG ?? null })) : [];
      const late = pens
        .filter((p) => p.state !== "sanitary_break" && batches.some((b) => b.penId === p.id))
        .map((p) => ({ p, last: lastEntryByPen(db, p.id) }))
        .filter((x) => !x.last || x.last < addDays(today, -organization.settings.lateEntryDays));
      const recordedToday = pens.filter((p) => batches.some((b) => b.penId === p.id) && lastEntryByPen(db, p.id) === today).length;
      const occupied = pens.filter((p) => batches.some((b) => b.penId === p.id)).length;
      return {
        organization,
        agencies,
        agencyId,
        lines,
        allPens,
        batchOptions,
        selectedBatch: selected?.id ?? "all",
        pens: pens.map((p) => ({ p, occ: penOccupancy(p, db.batches) })),
        batches,
        hens,
        eggsLast,
        lastEggDay,
        deadPeriod,
        initial,
        feedLast,
        fedBirds,
        lastFeedDay,
        fcr: fcrs.length ? fcrs.reduce((x, y) => x + y, 0) / fcrs.length : null,
        revenue,
        inputs,
        scoped,
        eggSeries,
        mortSeries,
        weightBatch,
        weightSeries,
        late,
        recordedToday,
        occupied,
        alerts: db.alerts.filter((a) => a.organizationId === s.organizationId && (a.status === "active" || a.status === "acknowledged") && (a.subjectType === "item" || agencyId === "all" || subjectAgency(a.subjectType, a.subjectId) === agencyId)).sort((a, z) => (a.severity === "critical" ? -1 : 1) - (z.severity === "critical" ? -1 : 1)),
        names: Object.fromEntries([...pensOf(db, s.organizationId).map((p) => [p.id, p.name]), ...db.batches.map((b) => [b.id, b.code]), ...db.items.map((i) => [i.id, i.name])]),
        losses: db.losses.filter((x) => x.organizationId === s.organizationId && x.status === "awaiting_confirmation" && (agencyId === "all" || db.batches.find((b) => b.id === x.batchId)?.agencyId === agencyId)).map((x) => ({ x, code: db.batches.find((b) => b.id === x.batchId)?.code ?? "—", author: db.users.find((u) => u.id === x.author)?.name ?? "—" })),
        anomalies: db.anomalies.filter((a) => a.organizationId === s.organizationId && a.status === "open").sort((a, z) => z.at.localeCompare(a.at)),
        now: new Date().toISOString(),
      };
    },
    [agencyFilter, lineId, penId, batchId, days],
  );
  if (!data) return <PageSkeleton />;
  const fresh = f(d.explain.freshness, { time: formatTime(data.now) });
  const complete = f(d.explain.completeness, { n: data.recordedToday, total: data.occupied });
  const laying = data.eggsLast !== null && data.hens > 0 ? (data.eggsLast / data.hens) * 100 : null;
  const mort = data.initial > 0 ? (data.deadPeriod / data.initial) * 100 : null;
  const ration = data.feedLast !== null && data.fedBirds > 0 ? (data.feedLast * 1000) / data.fedBirds : null;
  const result = data.revenue - data.inputs;

  return (
    <div>
      <PageHeader
        title={d.title}
        description={f(d.lead, { organization: data.organization.name, date: formatDate(today) })}
        actions={
          <>
            <Button href="/proprietaire/stocks/reception" variant="secondary" icon={<PackagePlus className="size-4" />}>
              {d.newReceipt}
            </Button>
            <Button href="/proprietaire/ventes/nouvelle" icon={<HandCoins className="size-4" />}>
              {d.newSale}
            </Button>
          </>
        }
      />
      <div className={cn("mb-6 grid gap-3 sm:grid-cols-2", data.agencies.length > 1 ? "xl:grid-cols-5" : "xl:grid-cols-4")}>
        {data.agencies.length > 1 && (
          <Select value={data.agencyId} onChange={(e) => setFilters({ agence: e.target.value, ligne: "all", enclos: "all", lot: "all" })} aria-label={d.agency}>
            <option value="all">{d.allAgencies}</option>
            {data.agencies.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        )}
        <Select value={lineId} onChange={(e) => setFilters({ ligne: e.target.value, enclos: "all", lot: "all" })} aria-label={d.line}>
          <option value="all">{d.allLines}</option>
          {data.lines.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </Select>
        <Select value={penId} onChange={(e) => setFilters({ enclos: e.target.value, lot: "all" })} aria-label={d.pen}>
          <option value="all">{d.allPens}</option>
          {data.allPens
            .filter((x) => lineId === "all" || x.lines.includes(lineId))
            .map(({ p }) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </Select>
        <Select value={data.selectedBatch} onChange={(e) => setFilters({ lot: e.target.value })} aria-label={d.batch}>
          <option value="all">{d.allBatches}</option>
          {data.batchOptions.map((b) => (
            <option key={b.id} value={b.id}>
              {b.code} · {b.name}
            </option>
          ))}
        </Select>
        <Select value={String(days)} onChange={(e) => setFilters({ jours: e.target.value })} aria-label={d.period}>
          {[7, 14, 30, 45].map((n) => (
            <option key={n} value={n}>
              {f(d.days, { n })}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <ExplainedMetric label={d.kpi.headcount} icon={<Users className="size-4" />} tone="navy" value={formatNumber(data.batches.reduce((x, b) => x + b.currentCount, 0), lang)} detail={f(d.kpi.headcountDetail, { n: data.batches.length })} explanation={{ ...d.explain.headcount, freshness: fresh, completeness: complete }} />
        <ExplainedMetric
          label={d.kpi.laying}
          icon={<Egg className="size-4" />}
          tone="terracotta"
          value={laying === null ? null : formatNumber(laying, lang, 1)}
          unit="%"
          detail={data.lastEggDay ? f(d.kpi.layingDetail, { eggs: formatNumber(data.eggsLast ?? 0, lang), hens: formatNumber(data.hens, lang), date: formatDate(data.lastEggDay) }) : undefined}
          explanation={{ ...d.explain.laying, freshness: fresh, completeness: complete }}
        />
        <ExplainedMetric label={d.kpi.mortality} icon={<Skull className="size-4" />} tone="error" value={mort === null ? null : formatNumber(mort, lang, 2)} unit="%" detail={f(d.kpi.mortalityDetail, { n: formatNumber(data.deadPeriod, lang) })} explanation={{ ...d.explain.mortality, freshness: fresh }} />
        <ExplainedMetric label={d.kpi.ration} icon={<Wheat className="size-4" />} tone="sage" value={ration === null ? null : formatNumber(ration, lang)} unit="g" detail={data.lastFeedDay ? f(d.kpi.rationDetail, { date: formatDate(data.lastFeedDay) }) : undefined} explanation={{ ...d.explain.ration, freshness: fresh }} />
        <ExplainedMetric label={d.kpi.fcr} icon={<Gauge className="size-4" />} tone="neutral" value={data.fcr === null ? null : formatNumber(data.fcr, lang, 2)} detail={d.kpi.fcrDetail} explanation={{ ...d.explain.fcr, freshness: fresh }} />
        <ExplainedMetric
          label={d.kpi.result}
          icon={<TrendingUp className="size-4" />}
          tone={result >= 0 ? "sage" : "error"}
          provisional
          value={<Amount value={result} signed />}
          detail={f(data.scoped ? d.kpi.resultDetailScoped : d.kpi.resultDetail, { rev: formatMoney(data.revenue, lang), cost: formatMoney(data.inputs, lang) })}
          explanation={{ ...d.explain.result, freshness: fresh }}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader title={d.charts.eggs} />
          <div className="p-4">
            <TrendArea data={data.eggSeries} dataKey="value" name={d.charts.eggs} height={240} />
          </div>
        </Card>
        <Card className="lg:col-span-4">
          <CardHeader title={d.charts.mortality} />
          <div className="p-4">
            <Bars data={data.mortSeries} dataKey="value" name={d.charts.mortality} color="var(--c-error)" height={240} />
          </div>
        </Card>
        <Card className="lg:col-span-7">
          <CardHeader title={data.weightBatch ? f(d.charts.weight, { batch: data.weightBatch.code }) : d.charts.weightMean} />
          <div className="p-4">
            <TrendLines
              data={data.weightSeries}
              unit="g"
              series={[
                { key: "mean", name: d.charts.weightMean, color: "var(--c-navy)" },
                { key: "max", name: d.charts.weightTarget, color: "var(--c-sage)", dashed: true },
              ]}
            />
          </div>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader title={d.occupancy} />
          <ul className="space-y-4 p-5">
            {data.pens.map(({ p, occ }) => (
              <li key={p.id}>
                <OccupancyBar value={occ} capacity={p.capacity} label={`${p.name}${p.state === "sanitary_break" ? ` · ${d.sanitary}` : ""}`} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader title={d.alerts} />
          {data.alerts.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{d.noAlerts}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.alerts.map((a) => (
                <li key={a.id} className="flex items-start gap-3 px-5 py-3.5">
                  {a.severity === "critical" ? <AlertOctagon className="mt-0.5 size-5 shrink-0 text-error" /> : <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {c.alertRule[a.rule]} · {data.names[a.subjectId] ?? "—"}
                    </p>
                    <p className="font-mono text-body-sm text-on-surface-variant">
                      {a.value} / {a.threshold} · {formatDate(a.at)}
                    </p>
                  </div>
                  {a.status === "active" ? (
                    <Button size="sm" variant="ghost" onClick={async () => (await run({ type: "alert.acknowledge", payload: { alertId: a.id } }, { silent: true })).ok && toast({ kind: "info", title: d.acknowledge })}>
                      {d.acknowledge}
                    </Button>
                  ) : (
                    <StatusPill tone="neutral">{acc.notifications.alertStatus[a.status]}</StatusPill>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader title={d.late} />
            {data.late.length === 0 ? (
              <p className="p-5 text-body-md text-on-surface-variant">{d.noLate}</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {data.late.map(({ p, last }) => (
                  <li key={p.id} className="flex items-center justify-between px-5 py-3">
                    <span className="font-semibold">{p.name}</span>
                    <StatusPill tone="warning">{f(d.lastEntry, { date: last ? formatDate(last) : d.never })}</StatusPill>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title={d.losses} />
            {data.losses.length === 0 ? (
              <p className="p-5 text-body-md text-on-surface-variant">{d.noLosses}</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {data.losses.map(({ x, code, author }) => (
                  <li key={x.id}>
                    <Link href={x.batchId ? `/proprietaire/lots/${x.batchId}` : "#"} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-low">
                      <span className="flex-1">
                        <span className="block font-semibold">
                          {c.lossType[x.type]} · {x.quantity} · <span className="font-mono">{code}</span>
                        </span>
                        <span className="block text-body-sm text-on-surface-variant">
                          {author} · {formatDate(x.activityDate)}
                        </span>
                      </span>
                      <Amount value={x.valuedAmount} className="text-body-md" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card id="synchronisation" className="scroll-mt-24 lg:col-span-12">
          <CardHeader title={d.anomalies} description={d.anomaliesHint} />
          {data.anomalies.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{d.noAnomalies}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.anomalies.map((a) => (
                <li key={a.id} className="flex items-start gap-3 px-5 py-3">
                  <CloudAlert className="mt-0.5 size-5 text-warning" />
                  <span className="flex-1">
                    <span className="block">{a.message}</span>
                    <span className="font-mono text-body-sm text-on-surface-variant">
                      {formatDate(a.at)} {formatTime(a.at)} · op {a.operationId.slice(0, 8)}
                    </span>
                  </span>
                  <StatusPill tone="warning">{a.kind === "conflict" ? c.sync.status.conflict : c.errors.insufficient_stock}</StatusPill>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
