"use client";

import { useState } from "react";
import { History, Pencil, Plus, Trash2, TriangleAlert } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Switch } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { Breadcrumb, PageHeader } from "@/components/ui/PageHeader";
import { DeniedState, EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Tabs } from "@/components/ui/Tabs";
import { useT } from "@/lib/i18n/provider";
import { prof } from "@/lib/i18n/messages/profiles";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { indicatorsFor } from "@/lib/domain/metrics";
import { BUILT_IN_KINDS, stagesOf, textIn, type HealthStep, type ProfileMeasure, type ProfileVocabulary } from "@/lib/domain/profiles";
import type { ProfilePayload } from "@/lib/mock/commands";
import { formatDate, formatNumber, formatTime } from "@/lib/format";

type Tab = "general" | "measures" | "vocabulary" | "health" | "indicators" | "history";

/** Code stable d'une mesure ajoutée, tiré de son libellé et unique dans le profil. */
function codeFor(label: string, taken: string[]) {
  const base =
    label
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "mesure";
  let code = base;
  for (let i = 2; taken.includes(code); i++) code = `${base}_${i}`;
  return code;
}

const num = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(",", ".")));

export function ProfileDetail({ id }: { id: string }) {
  const { m, f, lang } = useT(prof);
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [tab, setTab] = useState<Tab>("general");
  const [editing, setEditing] = useState<{ measure?: ProfileMeasure } | null>(null);
  const [form, setForm] = useState({ fr: "", en: "", unit: "", min: "", max: "" });
  const [vocab, setVocab] = useState<ProfileVocabulary | null>(null);
  const [step, setStep] = useState({ day: "", fr: "", en: "", product: "" });

  const data = useScopedData(
    (db, s) => {
      const p = db.profiles.find((x) => x.id === id && x.organizationId === s.organizationId);
      if (!p) return null;
      const batchIds = new Set(db.batches.filter((b) => b.profileId === p.id).map((b) => b.id));
      return {
        p,
        history: db.profileHistory.filter((h) => h.profileId === p.id).sort((a, z) => z.version - a.version),
        users: Object.fromEntries(db.users.map((u) => [u.id, u.name])),
        used: new Set(db.journal.filter((j) => batchIds.has(j.batchId)).map((j) => (j.type === "measure" ? j.measureCode : j.type))),
        products: Array.from(new Set(db.items.filter((i) => i.organizationId === s.organizationId && i.category === "veterinary" && !i.archived).map((i) => i.name))),
      };
    },
    [id],
  );
  if (data === null) return <DeniedState homeHref="/proprietaire/profils" />;
  if (!data) return <PageSkeleton />;
  const { p } = data;

  const save = async (changes: Partial<ProfilePayload>, summary: string) => {
    const r = await run({ type: "breedingProfile.save", payload: { profileId: p.id, version: p.version, summary, ...changes } }, { success: m.saved });
    return r.ok;
  };
  const label = (x: ProfileMeasure) => textIn(x.label, lang);

  const openMeasure = (measure?: ProfileMeasure) => {
    setEditing({ measure });
    setForm({ fr: measure?.label.fr ?? "", en: measure?.label.en ?? "", unit: measure?.unit ?? "", min: measure?.min !== undefined ? String(measure.min) : "", max: measure?.max !== undefined ? String(measure.max) : "" });
  };
  const saveMeasure = async () => {
    if (!editing) return;
    const prev = editing.measure;
    const labelText = { fr: form.fr.trim(), en: form.en.trim() || form.fr.trim() };
    const isNumber = !prev || prev.kind === "number";
    const next: ProfileMeasure = prev
      ? { ...prev, label: labelText, ...(isNumber ? { unit: form.unit, min: num(form.min), max: num(form.max) } : {}) }
      : { code: codeFor(labelText.fr, p.measures.map((x) => x.code)), kind: "number", label: labelText, unit: form.unit, min: num(form.min), max: num(form.max), active: true };
    const measures = prev ? p.measures.map((x) => (x.code === prev.code ? next : x)) : [...p.measures, next];
    if (await save({ measures }, f(prev ? m.summary.measureEdited : m.summary.measureAdded, { name: labelText.fr }))) setEditing(null);
  };
  const toggleMeasure = (x: ProfileMeasure, active: boolean) =>
    save({ measures: p.measures.map((y) => (y.code === x.code ? { ...y, active } : y)) }, f(active ? m.summary.measureOn : m.summary.measureOff, { name: x.label.fr }));
  const removeMeasure = (x: ProfileMeasure) => save({ measures: p.measures.filter((y) => y.code !== x.code) }, f(m.summary.measureRemoved, { name: x.label.fr }));

  const addStep = async () => {
    const day = Number(step.day);
    const next: HealthStep = { day, label: { fr: step.fr.trim(), en: step.en.trim() || step.fr.trim() }, product: step.product.trim() };
    if (await save({ healthPlan: [...p.healthPlan, next] }, f(m.summary.stepAdded, { name: `${f(m.health.dayN, { n: day })} ${next.label.fr}` }))) setStep({ day: "", fr: "", en: "", product: "" });
  };
  const removeStep = (index: number) => {
    const x = p.healthPlan[index];
    return save({ healthPlan: p.healthPlan.filter((_, i) => i !== index) }, f(m.summary.stepRemoved, { name: `${f(m.health.dayN, { n: x.day })} ${x.label.fr}` }));
  };

  const v = vocab ?? p.vocabulary;
  const setTerm = (k: keyof ProfileVocabulary, l: "fr" | "en", value: string) => setVocab({ ...v, [k]: { ...v[k], [l]: value } });
  const lifecycle = p.lifecycle.production
    ? p.lifecycle.proposeProductionAt !== undefined
      ? f(m.general.withProduction, { n: p.lifecycle.proposeProductionAt })
      : m.general.withProductionNoAge
    : p.lifecycle.proposeExitAt !== undefined
      ? f(m.general.withoutProduction, { n: p.lifecycle.proposeExitAt })
      : m.general.withoutProductionNoAge;

  return (
    <div>
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: m.title, href: "/proprietaire/profils" }, { label: textIn(p.name, lang) }]} />}
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-label-md text-on-surface-variant">{f(m.version, { n: p.version })}</span>
            {p.enabled ? <StatusPill tone="success">{m.enabled}</StatusPill> : <StatusPill tone="neutral">{m.disabled}</StatusPill>}
            {!p.validated && <StatusPill tone="warning">{m.toValidate}</StatusPill>}
          </div>
        }
        title={textIn(p.name, lang)}
        description={`${m.species[p.species]} · ${textIn(p.productionMode, lang)}`}
        actions={
          <label className="flex items-center gap-3 text-label-lg font-semibold">
            <Switch checked={p.enabled} onChange={(enabled) => void save({ enabled }, "")} label={m.enabled} />
            {m.enabled}
          </label>
        }
      />
      {!p.validated && (
        <p className="mb-5 flex gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          {m.toValidateBody}
        </p>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        className="mb-6"
        tabs={[
          { value: "general", label: m.tabs.general },
          { value: "measures", label: m.tabs.measures, count: p.measures.length },
          { value: "vocabulary", label: m.tabs.vocabulary },
          { value: "health", label: m.tabs.health, count: p.healthPlan.length },
          { value: "indicators", label: m.tabs.indicators, count: p.indicators.length },
          { value: "history", label: m.tabs.history, count: data.history.length },
        ]}
      />

      {tab === "general" && (
        <div className="space-y-6">
          <Card>
            <dl className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                [m.general.species, m.species[p.species]],
                [m.general.mode, textIn(p.productionMode, lang)],
                [m.general.counting, textIn(p.countingUnit, lang)],
                [m.general.tracking, m.tracking[p.tracking]],
                [m.general.prefix, p.codePrefix],
                [m.general.entryWeight, `${formatNumber(p.entryWeightG, lang)} g`],
                [m.general.lifecycle, lifecycle],
                [m.general.outputs, p.outputs.map((o) => c.product[o]).join(", ")],
              ].map(([k, value]) => (
                <div key={k}>
                  <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{k}</dt>
                  <dd className="mt-0.5 text-body-lg font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <CardHeader
              title={m.general.stages}
              description={m.general.stagesHint}
              action={
                <Button href="/proprietaire/referentiels" variant="secondary" size="sm">
                  {m.general.goReferentials}
                </Button>
              }
            />
            <ul className="divide-y divide-outline-variant">
              {stagesOf(p).map((x) => (
                <li key={x.code} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <span className="font-semibold">{textIn(x.name, lang)}</span>
                  <span className="font-mono text-body-md text-on-surface-variant">
                    {m.general.ages} {x.minAgeDays} – {x.maxAgeDays >= 9999 ? "∞" : x.maxAgeDays}
                    {x.minWeightG !== undefined && ` · ${m.general.weights} ${formatNumber(x.minWeightG, lang)} – ${x.maxWeightG !== undefined ? formatNumber(x.maxWeightG, lang) : "∞"}`}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {tab === "measures" && (
        <Card>
          <CardHeader
            title={m.tabs.measures}
            description={m.measures.lead}
            action={
              <Button size="sm" icon={<Plus className="size-4" />} onClick={() => openMeasure()}>
                {m.measures.add}
              </Button>
            }
          />
          <ul className="divide-y divide-outline-variant">
            {p.measures.map((x) => {
              const builtIn = BUILT_IN_KINDS.includes(x.kind);
              const bounds = x.min !== undefined || x.max !== undefined ? `${m.measures.bounds} ${x.min ?? "—"} – ${x.max ?? "—"}` : null;
              return (
                <li key={x.code} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {label(x)} {x.unit && <span className="font-normal text-on-surface-variant">({x.unit})</span>}
                    </p>
                    <p className="text-body-sm text-on-surface-variant">
                      {m.kind[x.kind]} · {builtIn ? m.measures.builtIn : m.measures.custom} · {x.states ? f(m.measures.onlyIn, { states: x.states.map((st) => c.batchState[st]).join(", ") }) : m.measures.always}
                      {bounds && ` · ${bounds}`}
                    </p>
                  </div>
                  <Switch checked={x.active} onChange={(active) => void toggleMeasure(x, active)} label={`${m.measures.active} · ${label(x)}`} />
                  <IconButton label={m.measures.edit} onClick={() => openMeasure(x)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  {!builtIn && !data.used.has(x.code) && (
                    <IconButton label={m.measures.remove} onClick={() => void removeMeasure(x)}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {tab === "vocabulary" && (
        <Card>
          <CardHeader title={m.tabs.vocabulary} description={m.vocabulary.lead} />
          <div className="space-y-5 p-5">
            {(["animals", "space", "batch"] as const).map((k) => (
              <div key={k} className="grid gap-4 sm:grid-cols-2">
                <Field label={`${m.vocabulary[k]} · ${m.vocabulary.fr}`} required>
                  <Input value={v[k].fr} onChange={(e) => setTerm(k, "fr", e.target.value)} />
                </Field>
                <Field label={`${m.vocabulary[k]} · ${m.vocabulary.en}`}>
                  <Input value={v[k].en} onChange={(e) => setTerm(k, "en", e.target.value)} />
                </Field>
              </div>
            ))}
            <div className="flex justify-end">
              <Button loading={busy} disabled={!vocab} onClick={async () => (await save({ vocabulary: v }, m.summary.vocabulary)) && setVocab(null)}>
                {c.actions.save}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {tab === "health" && (
        <Card>
          <CardHeader title={m.tabs.health} description={m.health.lead} />
          {p.healthPlan.length === 0 ? (
            <div className="p-5">
              <EmptyState title={m.health.empty} />
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {p.healthPlan.map((x, i) => (
                <li key={`${x.day}-${x.label.fr}`} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-14 shrink-0 font-mono font-semibold">{f(m.health.dayN, { n: x.day })}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{textIn(x.label, lang)}</span>
                    <span className="block text-body-sm text-on-surface-variant">{x.product}</span>
                  </span>
                  <IconButton label={m.health.remove} onClick={() => void removeStep(i)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
          <div className="grid gap-4 border-t border-outline-variant p-5 sm:grid-cols-2 lg:grid-cols-[6rem_1fr_1fr_1fr_auto] lg:items-end">
            <Field label={m.health.day} required>
              <Input inputMode="numeric" value={step.day} onChange={(e) => setStep({ ...step, day: e.target.value })} />
            </Field>
            <Field label={`${m.health.label} · ${m.vocabulary.fr}`} required>
              <Input value={step.fr} onChange={(e) => setStep({ ...step, fr: e.target.value })} />
            </Field>
            <Field label={`${m.health.label} · ${m.vocabulary.en}`}>
              <Input value={step.en} onChange={(e) => setStep({ ...step, en: e.target.value })} />
            </Field>
            <Field label={m.health.product} required>
              <Input list="profile-products" value={step.product} onChange={(e) => setStep({ ...step, product: e.target.value })} />
            </Field>
            <datalist id="profile-products">
              {data.products.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <Button icon={<Plus className="size-4" />} loading={busy} onClick={addStep}>
              {m.health.add}
            </Button>
          </div>
        </Card>
      )}

      {tab === "indicators" && (
        <div className="space-y-4">
          <p className="text-body-md text-on-surface-variant">{m.indicators.lead}</p>
          <ul className="grid gap-4 md:grid-cols-2">
            {indicatorsFor(p).map((i) => (
              <li key={i.code}>
                <Card className="h-full p-5">
                  <p className="font-serif text-headline-sm">
                    {textIn(i.label, lang)} <span className="font-sans text-body-md text-on-surface-variant">({i.unit})</span>
                  </p>
                  <dl className="mt-3 space-y-2 text-body-md">
                    <div>
                      <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.indicators.formula}</dt>
                      <dd>{textIn(i.formula, lang)}</dd>
                    </div>
                    <div>
                      <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.indicators.source}</dt>
                      <dd>{textIn(i.source, lang)}</dd>
                    </div>
                  </dl>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "history" && (
        <Card>
          <CardHeader title={m.tabs.history} description={m.history.lead} />
          <ul className="divide-y divide-outline-variant">
            {data.history.map((h) => (
              <li key={h.id} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded bg-surface-high text-on-surface-variant">
                  <History className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-body-md">
                    <span className="font-mono font-semibold">{f(m.version, { n: h.version })}</span> · {h.summary}
                    {h.version === p.version && <StatusPill tone="info" className="ml-2">{m.history.current}</StatusPill>}
                  </p>
                  <p className="font-mono text-body-sm text-on-surface-variant">
                    {formatDate(h.at.slice(0, 10))} {formatTime(h.at)} · {f(m.history.by, { name: h.by ? (data.users[h.by] ?? "—") : m.history.system })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Drawer
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.measure ? m.measures.edit : m.measures.add}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={saveMeasure}>
              {c.actions.save}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <Field label={m.measures.labelFr} required>
            <Input value={form.fr} onChange={(e) => setForm({ ...form, fr: e.target.value })} />
          </Field>
          <Field label={m.measures.labelEn}>
            <Input value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} />
          </Field>
          {(!editing?.measure || editing.measure.kind === "number") && (
            <>
              <Field label={m.measures.unit} required>
                <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="°C" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label={m.measures.min}>
                  <Input inputMode="decimal" value={form.min} onChange={(e) => setForm({ ...form, min: e.target.value })} />
                </Field>
                <Field label={m.measures.max}>
                  <Input inputMode="decimal" value={form.max} onChange={(e) => setForm({ ...form, max: e.target.value })} />
                </Field>
              </div>
            </>
          )}
        </div>
      </Drawer>
    </div>
  );
}

