"use client";

import { useMemo, useState } from "react";
import { Activity, ClipboardPen, Gauge, HeartPulse, Lightbulb, Scale, Skull, Store, Tag, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Overlay";
import { Breadcrumb, PageHeader } from "@/components/ui/PageHeader";
import { DeniedState, EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill, type Tone } from "@/components/ui/StatusPill";
import { Tabs } from "@/components/ui/Tabs";
import { Amount } from "@/components/data/Amount";
import { TrendLines } from "@/components/data/Charts";
import { ExplainedMetric } from "@/components/data/ExplainedMetric";
import { useT } from "@/lib/i18n/provider";
import { lot } from "@/lib/i18n/messages/lot";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { allowedTransitions, categoryForAge, proposedTransition, weightOutOfRange, ageInDays } from "@/lib/domain/rules";
import { indicator, indicatorsFor, latestWeightG, layingRate, meanWeightG, mortalityRate } from "@/lib/domain/metrics";
import { measureOf, profileById, textIn } from "@/lib/domain/profiles";
import { addDays, formatAge, formatDate, formatNumber, formatTime, todayISO } from "@/lib/format";
import type { BatchState, JournalEntry, JournalType } from "@/lib/domain/types";
import { findPen, parentGroupOf, pathOf } from "@/lib/domain/spaces";
import { journey } from "@/lib/i18n/messages/journey";
import { BatchAnimals, BatchHeadcount, BatchTrace } from "./BatchJourney";

type Tab = "summary" | "headcount" | "journal" | "health" | "losses" | "trace" | "animals" | "costs" | "history";

export function batchStateTone(s: BatchState): Tone {
  return s === "in_production" ? "success" : s === "installed" ? "info" : s === "exiting" ? "warning" : s === "planned" ? "pending" : "neutral";
}

export function LotDetail({ batchId, base }: { batchId: string; base: "/proprietaire" | "/agence" }) {
  const { m, f, lang } = useT(lot);
  const c = useT(common).m;
  const jm = useT(journey).m;
  const { run, busy } = useCommand();
  const [tab, setTab] = useState<Tab>("summary");
  const [jType, setJType] = useState<string>("all");
  const [modal, setModal] = useState<"state" | "class" | "cost" | null>(null);
  const [toState, setToState] = useState<BatchState | "">("");
  const [toCat, setToCat] = useState("");
  const [cost, setCost] = useState("");
  const isOwner = base === "/proprietaire";

  const data = useScopedData(
    (db, s) => {
      const b = db.batches.find((x) => x.id === batchId && x.organizationId === s.organizationId);
      if (!b || !s.penIds.includes(b.penId)) return null;
      const pen = findPen(db, b.penId)!;
      const line = parentGroupOf(db, pen);
      const path = pathOf(db, pen);
      const organization = db.organizations.find((x) => x.id === s.organizationId)!;
      const journal = db.journal.filter((j) => j.batchId === b.id).sort((a, z) => z.activityDate.localeCompare(a.activityDate) || z.recordedAt.localeCompare(a.recordedAt));
      const users = Object.fromEntries(db.users.map((u) => [u.id, u.name]));
      const items = Object.fromEntries(db.items.map((i) => [i.id, i]));
      const causes = Object.fromEntries(db.lossCauses.map((x) => [x.id, x.label]));
      const lots = Object.fromEntries(db.stockLots.map((x) => [x.id, x]));
      return {
        b: { ...b },
        profile: profileById(db, b.profileId),
        pen,
        line,
        path,
        organization,
        breed: db.breeds.find((x) => x.id === b.breedId)?.name ?? "—",
        category: db.categories.find((x) => x.id === b.categoryId),
        categories: db.categories.filter((x) => x.organizationId === s.organizationId && x.profileId === b.profileId && !x.archived),
        journal,
        dues: db.healthDues.filter((d) => d.batchId === b.id).sort((a, z) => a.dueDate.localeCompare(z.dueDate)),
        acts: db.healthActs.filter((a) => a.batchId === b.id).sort((a, z) => z.activityDate.localeCompare(a.activityDate)),
        losses: db.losses.filter((x) => x.batchId === b.id),
        events: db.batchEvents.filter((e) => e.batchId === b.id).sort((a, z) => z.at.localeCompare(a.at)),
        movements: db.movements.filter((mv) => mv.batchId === b.id && mv.type === "consumption"),
        sales: db.sales.filter((x) => x.batchId === b.id),
        receipt: (() => {
          const r = b.chickReceiptId ? db.chickReceipts.find((x) => x.id === b.chickReceiptId) : undefined;
          return r ? { date: r.activityDate, quantity: r.quantity, supplier: db.suppliers.find((x) => x.id === r.supplierId)?.name ?? "—" } : null;
        })(),
        installedIn: db.batchEvents.find((e) => e.batchId === b.id && e.type === "installed")?.detail ?? pen.name,
        users,
        items,
        causes,
        lots,
      };
    },
    [batchId],
  );

  const today = todayISO();
  const derived = useMemo(() => {
    if (!data) return null;
    const { b, journal } = data;
    const age = ageInDays(b.hatchDate, today);
    const lastEggs = journal.find((j) => j.type === "eggs");
    const lr = lastEggs ? layingRate(lastEggs.eggsTotal ?? 0, b.currentCount) : null;
    const w = latestWeightG(b.id, journal);
    const laySeries = Array.from({ length: 30 }, (_, i) => {
      const date = addDays(today, -(29 - i));
      const e = journal.filter((j) => j.type === "eggs" && j.activityDate === date);
      return { date, rate: e.length ? Math.round((e.reduce((s, j) => s + (j.eggsTotal ?? 0), 0) / Math.max(1, b.currentCount)) * 1000) / 10 : null };
    });
    const weights = journal
      .filter((j) => j.type === "weighing")
      .map((j) => ({ date: j.activityDate, mean: meanWeightG(j), min: data.category?.minWeightG ?? null, max: data.category?.maxWeightG ?? null }))
      .reverse();
    const profile = data.profile;
    return {
      age,
      lr,
      lastEggs,
      w,
      laySeries,
      weights,
      mort: mortalityRate(b, journal),
      proposal: profile ? proposedTransition(b, profile, age) : null,
      suggestedCat: categoryForAge(data.categories, b.profileId, age),
      // 4a.4 : les autres indicateurs suivis par le profil (ration, indice de consommation, GMQ…).
      extra: profile
        ? indicatorsFor(profile)
            .filter((i) => !["mortality", "laying_rate", "mean_weight"].includes(i.code))
            .map((i) => ({ i, value: indicator(i.code, { batch: b, journal, profile, date: journal.find((j) => j.type === "feed")?.activityDate ?? today }) }))
        : [],
    };
  }, [data, today]);

  if (data === null) return <DeniedState homeHref={base === "/proprietaire" ? "/proprietaire/lots" : "/agence"} />;
  if (data === undefined || !derived) return <PageSkeleton />;
  const { b, pen, line, path, organization } = data;
  const profile = data.profile;
  const transitions = profile ? allowedTransitions(profile, b.state) : [];
  const lays = !!profile?.indicators.includes("laying_rate");
  const entryLabel = (j: JournalEntry) => {
    const x = measureOf(profile, j);
    return x ? textIn(x.label, lang) : c.journalType[j.type];
  };

  const fmtEntry = (j: JournalEntry) => {
    switch (j.type) {
      case "feed":
        return `${formatNumber(j.feedKg ?? 0, lang)} kg · ${data.items[j.feedItemId ?? ""]?.name ?? ""}`;
      case "water":
        return j.waterL === "unavailable" ? m.journal.unavailable : `${formatNumber(Number(j.waterL), lang)} L`;
      case "eggs":
        return `${formatNumber(j.eggsTotal ?? 0, lang)} (${formatNumber(j.eggsStandard ?? 0, lang)} / ${j.eggsBroken ?? 0} / ${j.eggsDowngraded ?? 0})`;
      case "mortality":
        return `${j.mortality} · ${m.journal.cause} : ${data.causes[j.mortalityCauseId ?? ""] ?? "—"}`;
      case "weighing":
        return `${formatNumber(meanWeightG(j) ?? 0, lang)} g · ${f(m.journal.sample, { n: j.sampleSize ?? 0 })}`;
      case "observation":
        return j.note ?? "";
      case "measure": {
        const x = measureOf(profile, j);
        return `${formatNumber(j.value ?? 0, lang, 1)} ${x?.unit ?? ""}`.trim();
      }
    }
  };
  const jIcons: Record<JournalType, React.ReactNode> = {
    feed: <Tag className="size-4" />,
    water: <Activity className="size-4" />,
    eggs: <Tag className="size-4" />,
    mortality: <Skull className="size-4" />,
    weighing: <Scale className="size-4" />,
    observation: <ClipboardPen className="size-4" />,
    measure: <Gauge className="size-4" />,
  };

  const explain = (formula: string, source: string) => ({ formula, source, freshness: data.journal[0] ? `${formatDate(data.journal[0].activityDate)} · ${formatTime(data.journal[0].recordedAt)}` : "—" });

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: "summary", label: m.tabs.summary },
    { value: "headcount", label: jm.tabs.headcount },
    { value: "journal", label: m.tabs.journal, count: data.journal.length },
    { value: "health", label: m.tabs.health, count: data.acts.length },
    { value: "losses", label: m.tabs.losses, count: data.losses.length },
    { value: "trace", label: jm.tabs.trace },
    ...(profile && profile.tracking !== "collective" ? [{ value: "animals" as Tab, label: jm.tabs.animals }] : []),
    ...(isOwner ? [{ value: "costs" as Tab, label: m.tabs.costs }] : []),
    { value: "history", label: m.tabs.history },
  ];
  const inputCost = data.movements.reduce((s, mv) => s + -mv.quantity * (mv.unitCost ?? 0), 0);
  const salesTotal = data.sales.reduce((s, x) => s + (x.total ?? 0), 0);
  // R6: without a purchase cost the result cannot be computed; never count it as 0.
  const result = b.purchaseCost === null ? null : salesTotal - inputCost - b.purchaseCost;

  return (
    <div>
      <PageHeader
        breadcrumb={
          <Breadcrumb
            items={[
              { label: organization.name, href: isOwner ? "/proprietaire/tableau-de-bord" : "/agence" },
              ...(line ? [{ label: line.name, href: isOwner ? "/proprietaire/espaces" : undefined }] : []),
              { label: pen.name, href: isOwner ? "/proprietaire/espaces" : `/agence/enclos/${pen.id}` },
              { label: b.code },
            ]}
          />
        }
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-label-md text-on-surface-variant">{b.code}</span>
            <StatusPill tone={batchStateTone(b.state)}>{c.batchState[b.state]}</StatusPill>
            {b.purchaseCost === null && isOwner && <StatusPill tone="warning">{m.costMissing}</StatusPill>}
          </div>
        }
        title={b.name}
        description={`${profile ? textIn(profile.name, lang) : "—"} · ${data.breed} · ${f(m.hatch, { date: formatDate(b.hatchDate) })}${b.hatchEstimated ? ` (${m.estimated})` : ""}`}
        actions={
          <>
            {b.state !== "closed" && (
              <Button variant="secondary" onClick={() => (setToState(derived.proposal ?? transitions[0] ?? ""), setModal("state"))}>
                {m.changeState}
              </Button>
            )}
            {b.state !== "closed" && (
              <Button variant="secondary" onClick={() => (setToCat(derived.suggestedCat?.id ?? b.categoryId), setModal("class"))}>
                {m.reclassify}
              </Button>
            )}
            {isOwner && b.purchaseCost === null && <Button onClick={() => setModal("cost")}>{m.completeCost}</Button>}
          </>
        }
      />

      {!isOwner && (
        <div className="mb-5 grid grid-cols-3 gap-2">
          <Button href={`/agence/journal?lot=${b.id}`} icon={<ClipboardPen className="size-4" />} size="lg">
            {m.actions.journal}
          </Button>
          <Button href={`/agence/sante/acte?lot=${b.id}`} variant="tonal" icon={<HeartPulse className="size-4" />} size="lg">
            {m.actions.health}
          </Button>
          <Button href={`/agence/pertes/nouvelle?lot=${b.id}`} variant="tonal" icon={<Skull className="size-4" />} size="lg">
            {m.actions.loss}
          </Button>
        </div>
      )}

      {derived.proposal && (
        <div className="mb-5 flex flex-col gap-3 rounded-md border border-primary/30 bg-primary-container/40 p-4 sm:flex-row sm:items-center">
          <Lightbulb className="size-5 shrink-0 text-primary" />
          <div className="flex-1">
            <p className="font-semibold">{m.proposal}</p>
            <p className="text-body-md">{f(m.proposalBody, { age: formatAge(derived.age, lang), to: c.batchState[derived.proposal] })}</p>
          </div>
          <Button size="sm" onClick={() => (setToState(derived.proposal!), setModal("state"))}>
            {c.actions.confirm}
          </Button>
        </div>
      )}

      <Tabs value={tab} onChange={setTab} tabs={tabs} className="mb-6" />

      {tab === "summary" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <ExplainedMetric label={m.headcount} icon={<Users className="size-4" />} tone="navy" value={formatNumber(b.currentCount, lang)} detail={f(m.initial, { n: formatNumber(b.initialCount, lang) })} explanation={explain(jm.headcount.formula, jm.headcount.source)} />
            <ExplainedMetric label={m.age} icon={<Activity className="size-4" />} tone="sage" value={formatAge(derived.age, lang)} detail={`${derived.age} ${c.units.days} · ${data.category?.name ?? "—"}`} explanation={explain("date du jour − date d’éclosion", "Fiche du lot")} />
            <ExplainedMetric label={m.mortality} icon={<Skull className="size-4" />} tone="error" value={derived.mort === null ? null : formatNumber(derived.mort, lang, 2)} unit="%" explanation={explain("morts du journal / effectif initial × 100", "Déclarations de mortalité")} />
            {lays ? (
              <ExplainedMetric label={m.laying} icon={<Tag className="size-4" />} tone="terracotta" value={derived.lr === null ? null : formatNumber(derived.lr, lang, 1)} unit="%" detail={derived.lastEggs ? formatDate(derived.lastEggs.activityDate) : undefined} explanation={explain("œufs collectés / poules présentes × 100", "Collecte du dernier jour saisi")} />
            ) : (
              <ExplainedMetric
                label={m.weight}
                icon={<Scale className="size-4" />}
                tone="terracotta"
                value={derived.w === null ? null : formatNumber(derived.w, lang)}
                unit="g"
                detail={weightOutOfRange(data.category, derived.w) ? m.weightOut : data.category?.name}
                explanation={explain("poids de l’échantillon / taille de l’échantillon", "Dernière pesée")}
              />
            )}
          </div>
          {derived.extra.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {derived.extra.map(({ i, value }) => (
                <ExplainedMetric
                  key={i.code}
                  label={textIn(i.label, lang)}
                  icon={<Gauge className="size-4" />}
                  tone="navy"
                  value={value === null ? null : formatNumber(value, lang, i.digits)}
                  unit={i.unit}
                  explanation={explain(textIn(i.formula, lang), textIn(i.source, lang))}
                />
              ))}
            </div>
          )}
          <div className="grid gap-6 lg:grid-cols-2">
            {lays && (
              <Card>
                <CardHeader title={m.charts.laying} />
                <div className="p-4">
                  <TrendLines data={derived.laySeries} series={[{ key: "rate", name: m.charts.laying, color: "var(--c-terracotta)" }]} unit="%" />
                </div>
              </Card>
            )}
            <Card className={lays ? "" : "lg:col-span-2"}>
              <CardHeader title={m.charts.weight} />
              <div className="p-4">
                {derived.weights.length === 0 ? (
                  <EmptyState title={c.states.naHint} />
                ) : (
                  <TrendLines
                    data={derived.weights}
                    unit="g"
                    series={[
                      { key: "mean", name: m.charts.mean, color: "var(--c-navy)" },
                      { key: "min", name: m.charts.min, color: "var(--c-sage)", dashed: true },
                      { key: "max", name: m.charts.max, color: "var(--c-sage)", dashed: true },
                    ]}
                  />
                )}
              </div>
            </Card>
          </div>
          <Card>
            <dl className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [m.location, path],
                [m.category, data.category?.name ?? "—"],
                [m.origin, m.origins[b.origin]],
                [m.breed, data.breed],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{k}</dt>
                  <dd className="mt-0.5 text-body-lg font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      )}

      {tab === "headcount" && <BatchHeadcount batchId={b.id} base={base} />}
      {tab === "trace" && <BatchTrace batchId={b.id} base={base} />}
      {tab === "animals" && <BatchAnimals batchId={b.id} />}

      {tab === "journal" && (
        <Card>
          <div className="border-b border-outline-variant p-4">
            <Select value={jType} onChange={(e) => setJType(e.target.value)} className="max-w-xs" aria-label={m.journal.type}>
              <option value="all">{m.journal.all}</option>
              {(profile?.measures ?? []).map((x) => (
                <option key={x.code} value={x.code}>
                  {textIn(x.label, lang)}
                </option>
              ))}
            </Select>
          </div>
          {data.journal.length === 0 ? (
            <div className="p-5">
              <EmptyState title={m.journal.empty} />
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.journal
                .filter((j) => jType === "all" || (j.type === "measure" ? j.measureCode : j.type) === jType)
                .slice(0, 80)
                .map((j) => (
                  <li key={j.id} className="flex items-start gap-3 px-5 py-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded bg-surface-high text-on-surface-variant">{jIcons[j.type]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-body-md">
                        <span className="font-semibold">{entryLabel(j)}</span> · {fmtEntry(j)}
                      </p>
                      <p className="font-mono text-body-sm text-on-surface-variant">
                        {formatDate(j.activityDate)} · {data.users[j.author] ?? "—"} · {m.journal.recorded} {formatDate(j.recordedAt.slice(0, 10))} {formatTime(j.recordedAt)}
                      </p>
                    </div>
                    {isOwner && j.valuedCost !== undefined && <Amount value={j.valuedCost} className="text-body-sm text-on-surface-variant" />}
                  </li>
                ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "health" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader title={m.health.due} />
            <ul className="divide-y divide-outline-variant">
              {data.dues.map((d) => {
                const late = d.status === "expected" && d.dueDate < today;
                return (
                  <li key={d.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span>
                      <span className="block font-semibold">{d.label}</span>
                      <span className="font-mono text-body-sm text-on-surface-variant">
                        J{d.ageDay} · {formatDate(d.dueDate)}
                      </span>
                    </span>
                    <StatusPill tone={d.status === "done" ? "success" : late ? "error" : d.dueDate === today ? "warning" : "neutral"}>{late ? m.health.statuses.late : m.health.statuses[d.status]}</StatusPill>
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card>
            <CardHeader title={m.health.acts} />
            {data.acts.length === 0 ? (
              <p className="p-5 text-body-md text-on-surface-variant">{m.health.empty}</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {data.acts.map((a) => (
                  <li key={a.id} className="px-5 py-3">
                    <p className="font-semibold">{data.items[a.itemId]?.name}</p>
                    <p className="font-mono text-body-sm text-on-surface-variant">
                      {formatDate(a.activityDate)} · {m.health.dose} {formatNumber(a.dose, lang)} · {a.stockLotId ? data.lots[a.stockLotId]?.manufacturerLot : "—"} · {data.users[a.author]}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      {tab === "losses" && (
        <Card>
          {data.losses.length === 0 ? (
            <div className="p-5">
              <EmptyState title={m.losses.empty} />
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.losses.map((l) => (
                <li key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span className="flex-1">
                    <span className="block font-semibold">
                      {c.lossType[l.type]} · {formatNumber(l.quantity, lang)}
                    </span>
                    <span className="block text-body-sm text-on-surface-variant">
                      {data.causes[l.causeId]} · {formatDate(l.activityDate)} · {data.users[l.author]}
                    </span>
                    {l.note && <span className="block text-body-sm italic">« {l.note} »</span>}
                  </span>
                  <Amount value={l.valuedAmount} className="text-body-md" />
                  <StatusPill tone={l.status === "awaiting_confirmation" ? "warning" : l.status === "contested" ? "error" : "success"}>{m.losses.statuses[l.status]}</StatusPill>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "costs" && isOwner && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader title={m.costs.result} description={m.costs.provisional} />
            <dl className="divide-y divide-outline-variant">
              <div className="flex items-center justify-between px-5 py-3">
                <dt>{m.costs.purchase}</dt>
                <dd>{b.purchaseCost === null ? <StatusPill tone="warning">{m.costMissing}</StatusPill> : <Amount value={-b.purchaseCost} />}</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt>{m.costs.inputs}</dt>
                <dd>
                  <Amount value={-inputCost} />
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt>{m.costs.sales}</dt>
                <dd>
                  <Amount value={salesTotal} signed />
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-y-1 bg-surface-low px-5 py-4">
                <dt className="font-serif text-headline-sm">{m.costs.result}</dt>
                <dd className="flex items-center gap-2">
                  {result === null ? (
                    <span className="font-mono text-headline-sm text-on-surface-variant">
                      {c.states.na}
                    </span>
                  ) : (
                    <>
                      <Amount value={result} signed className="text-headline-sm" />
                      <span className="rounded-full border border-dashed border-outline px-2 text-label-sm text-on-surface-variant">{c.states.provisional}</span>
                    </>
                  )}
                </dd>
                {result === null && <dd className="basis-full text-body-sm text-on-surface-variant">{m.costs.resultNa}</dd>}
              </div>
            </dl>
          </Card>
          <Card className="lg:col-span-5">
            <CardHeader title={m.costs.breakdown} />
            <ul className="divide-y divide-outline-variant">
              {Object.entries(
                data.movements.reduce<Record<string, { q: number; v: number }>>((acc, mv) => {
                  const k = mv.itemId;
                  acc[k] = { q: (acc[k]?.q ?? 0) - mv.quantity, v: (acc[k]?.v ?? 0) - mv.quantity * mv.unitCost };
                  return acc;
                }, {}),
              ).map(([id, x]) => (
                <li key={id} className="flex items-center justify-between px-5 py-3 text-body-md">
                  <span>
                    <span className="block font-semibold">{data.items[id]?.name}</span>
                    <span className="font-mono text-body-sm text-on-surface-variant">
                      {formatNumber(x.q, lang)} {data.items[id]?.unit}
                    </span>
                  </span>
                  <Amount value={x.v} />
                </li>
              ))}
            </ul>
            <div className="border-t border-outline-variant p-4">
              <Button href={`/proprietaire/ventes/nouvelle?lot=${b.id}`} variant="secondary" icon={<Store className="size-4" />}>
                {m.actions.sale}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {tab === "history" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5 lg:self-start">
            <CardHeader title={m.filiation.title} description={m.filiation.lead} />
            <ol className="space-y-4 p-5">
              {[
                { label: m.filiation.origin, body: m.origins[b.origin], sub: data.receipt ? f(m.filiation.receipt, { date: formatDate(data.receipt.date), supplier: data.receipt.supplier, n: formatNumber(data.receipt.quantity, lang) }) : m.filiation.noReceipt },
                { label: m.filiation.hatch, body: `${formatDate(b.hatchDate)}${b.hatchEstimated ? ` (${m.estimated})` : ""}`, sub: data.breed },
                { label: m.filiation.installed, body: f(m.filiation.installedBody, { date: formatDate(b.installedAt), pen: data.installedIn, n: formatNumber(b.initialCount, lang) }), sub: m.filiation.transfers },
                { label: m.filiation.today, body: f(m.filiation.todayBody, { pen: pen.name, category: data.category?.name ?? "—", n: formatNumber(b.currentCount, lang) }), sub: c.batchState[b.state] },
              ].map((step, i, all) => (
                <li key={step.label} className="relative pl-7">
                  {i < all.length - 1 && <span className="absolute left-[5px] top-4 h-[calc(100%+0.5rem)] w-px bg-outline-variant" aria-hidden />}
                  <span className="absolute left-0 top-1.5 size-3 rounded-full border-2 border-terracotta bg-surface-lowest" aria-hidden />
                  <p className="text-label-sm font-semibold uppercase tracking-[0.12em] text-on-surface-variant">{step.label}</p>
                  <p className="font-semibold">{step.body}</p>
                  <p className="text-body-sm text-on-surface-variant">{step.sub}</p>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="lg:col-span-7">
            <CardHeader title={m.filiation.timeline} />
            {data.events.length === 0 ? (
              <p className="p-5 text-body-md text-on-surface-variant">{m.history.empty}</p>
            ) : (
              <ol className="relative ml-8 border-l border-outline-variant py-4">
                {data.events.map((e) => (
                  <li key={e.id} className="relative mb-4 pl-6 last:mb-0">
                    <span className="absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-surface-lowest bg-terracotta" />
                    <p className="font-semibold">
                      {m.history.events[e.type]} <span className="font-normal text-on-surface-variant">· {e.type === "state_changed" ? e.detail.split("→").map((x) => c.batchState[x as BatchState] ?? x).join(" → ") : e.detail}</span>
                    </p>
                    <p className="font-mono text-body-sm text-on-surface-variant">
                      {formatDate(e.at)} {formatTime(e.at)} · {data.users[e.by] ?? "—"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={modal === "state"}
        onClose={() => setModal(null)}
        title={toState ? f(m.changeStateTitle, { to: c.batchState[toState] }) : m.changeState}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} disabled={!toState} onClick={async () => (await run({ type: "batch.changeState", payload: { batchId: b.id, to: toState as BatchState, version: b.version } }, { success: m.saved })).ok && setModal(null)}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        {transitions.length === 0 ? (
          <p>{m.noTransition}</p>
        ) : (
          <div className="space-y-3">
            <Select value={toState} onChange={(e) => setToState(e.target.value as BatchState)} aria-label={m.changeState}>
              {transitions.map((t) => (
                <option key={t} value={t}>
                  {c.batchState[t]}
                </option>
              ))}
            </Select>
            <p className="text-body-md text-on-surface-variant">{m.changeStateBody}</p>
          </div>
        )}
      </Modal>
      <Modal
        open={modal === "class"}
        onClose={() => setModal(null)}
        title={m.reclassifyTitle}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={async () => (await run({ type: "batch.reclassify", payload: { batchId: b.id, categoryId: toCat } }, { success: m.saved })).ok && setModal(null)}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Select value={toCat} onChange={(e) => setToCat(e.target.value)} aria-label={m.category}>
            {data.categories.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {x.minAgeDays}–{x.maxAgeDays >= 9999 ? "∞" : x.maxAgeDays} j
              </option>
            ))}
          </Select>
          <p className="text-body-md text-on-surface-variant">{f(m.reclassifyHint, { cat: derived.suggestedCat?.name ?? "—" })}</p>
        </div>
      </Modal>
      <Modal
        open={modal === "cost"}
        onClose={() => setModal(null)}
        title={m.completeCost}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={async () => (await run({ type: "batch.completeCost", payload: { batchId: b.id, cost: Number(cost) } }, { success: m.saved })).ok && setModal(null)}>
              {c.actions.save}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-body-md text-on-surface-variant">{m.completeCostHint}</p>
          <Field label={m.cost} required>
            <Input inputMode="numeric" value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, ""))} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
