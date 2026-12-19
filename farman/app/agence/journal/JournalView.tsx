"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { CheckCircle2, Clock, Droplets, Egg, Gauge, NotebookPen, Scale, Skull, Wheat } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Modal } from "@/components/ui/Overlay";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useQueue } from "@/lib/services/usePending";
import { addDays, formatNumber, todayISO } from "@/lib/format";
import type { JournalPayload } from "@/lib/mock/commands";
import type { JournalType } from "@/lib/domain/types";
import { findPen } from "@/lib/domain/spaces";
import { measuresFor, textIn, type MeasureKind, type ProfileMeasure } from "@/lib/domain/profiles";

function Section({ icon, title, status, children, onSave, busy, saveLabel }: { icon: ReactNode; title: string; status: "none" | "pending" | "done"; children: ReactNode; onSave: () => void; busy?: boolean; saveLabel: string }) {
  const { m } = useT(sup);
  return (
    <section className={cn("flex min-w-0 flex-col rounded-md border bg-surface-lowest", status === "done" ? "border-success/40" : status === "pending" ? "border-tertiary/40" : "border-outline-variant")}>
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-outline-variant px-4 py-3">
        <h2 className="flex items-center gap-2 font-serif text-headline-sm">
          <span className="text-terracotta">{icon}</span> {title}
        </h2>
        {status === "done" && (
          <StatusPill tone="success" icon={<CheckCircle2 className="size-3.5" />}>
            {m.journal.recordedToday}
          </StatusPill>
        )}
        {status === "pending" && (
          <StatusPill tone="pending" icon={<Clock className="size-3.5" />}>
            {m.day.pending}
          </StatusPill>
        )}
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">
        {children}
        <Button size="lg" full className="mt-auto" variant={status === "none" ? "primary" : "secondary"} loading={busy} onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
    </section>
  );
}

export function JournalView() {
  const { m, f, lang } = useT(sup);
  const j = m.journal;
  const c = useT(common).m;
  const params = useSearchParams();
  const toast = useToast();
  const { run } = useCommand();
  const queue = useQueue();
  const today = todayISO();
  const [penId, setPenId] = useState(params.get("enclos") ?? "");
  const [batchId, setBatchId] = useState(params.get("lot") ?? "");
  const [date, setDate] = useState(today);
  const [busy, setBusy] = useState<string | null>(null);

  const data = useScopedData((db, s) => {
    const organization = db.organizations.find((x) => x.id === s.organizationId)!;
    const pens = s.penIds
      .map((id) => findPen(db, id)!)
      .filter((p) => p && p.state !== "sanitary_break")
      .map((p) => ({ p, batches: db.batches.filter((b) => b.penId === p.id && (b.state === "installed" || b.state === "in_production" || b.state === "exiting")) }))
      .filter((x) => x.batches.length > 0);
    return {
      organization,
      pens,
      feeds: db.items.filter((i) => i.organizationId === s.organizationId && i.category === "feed" && !i.archived),
      causes: db.lossCauses.filter((x) => x.organizationId === s.organizationId && !x.archived && x.appliesTo.includes("birds")),
      journal: db.journal.filter((x) => x.organizationId === s.organizationId),
      profiles: db.profiles.filter((x) => x.organizationId === s.organizationId),
    };
  });

  // Preselect from ?lot= or the first pen.
  useEffect(() => {
    if (!data) return;
    if (batchId && !penId) {
      const owner = data.pens.find((x) => x.batches.some((b) => b.id === batchId));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- derive pen from a deep-linked batch
      if (owner) setPenId(owner.p.id);
    } else if (!penId && data.pens[0]) setPenId(data.pens[0].p.id);
  }, [data, batchId, penId]);

  const pen = data?.pens.find((x) => x.p.id === penId);
  const batch = pen?.batches.find((b) => b.id === batchId) ?? pen?.batches[0];
  const bj = data && batch ? data.journal.filter((x) => x.batchId === batch.id) : [];
  const lastFeed = bj.filter((x) => x.type === "feed" && x.activityDate < date).sort((a, z) => z.activityDate.localeCompare(a.activityDate))[0];

  const [feedItem, setFeedItem] = useState("");
  const [feedKg, setFeedKg] = useState<number | null>(null);
  const [water, setWater] = useState<number | null>(null);
  const [waterNA, setWaterNA] = useState(false);
  const [eggs, setEggs] = useState({ total: null as number | null, broken: 0 as number | null, down: 0 as number | null });
  const [dead, setDead] = useState<number | null>(null);
  const [cause, setCause] = useState("");
  const [sample, setSample] = useState<number | null>(30);
  const [weight, setWeight] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [values, setValues] = useState<Record<string, number | null>>({});
  const [confirmDead, setConfirmDead] = useState(false);

  if (!data) return <PageSkeleton />;
  if (data.pens.length === 0) return <EmptyState title={m.day.noPens} body={m.day.noPensHint} />;

  // Une saisie est repérée par le code de sa mesure : la nature pour une mesure intégrée, le code pour une mesure libre.
  const codeOf = (x: { type: JournalType; measureCode?: string }) => (x.type === "measure" ? x.measureCode : x.type);
  const statusOf = (code: string): "none" | "pending" | "done" => {
    if (!batch) return "none";
    if (queue.some((o) => (o.status === "pending" || o.status === "sending") && o.command.type === "journal.record" && o.command.payload.batchId === batch.id && codeOf(o.command.payload) === code && o.command.payload.activityDate === date)) return "pending";
    if (bj.some((x) => codeOf(x) === code && x.activityDate === date)) return "done";
    return "none";
  };

  const save = async (measure: ProfileMeasure, extra: Partial<JournalPayload>, reset: () => void) => {
    if (!batch) return;
    const type: JournalType = measure.kind === "number" ? "measure" : measure.kind;
    setBusy(measure.code);
    const r = await run({ type: "journal.record", payload: { batchId: batch.id, penId: batch.penId, type, activityDate: date, ...(type === "measure" ? { measureCode: measure.code } : {}), ...extra } }, { success: j.saved, queued: j.savedPending, silent: true });
    setBusy(null);
    if (r.queued) toast({ kind: "pending", title: j.savedPending });
    else if (r.ok) toast({ kind: "success", title: `${textIn(measure.label, lang)} · ${j.saved}`, body: r.result?.anomaly ? j.anomaly : undefined });
    else toast({ kind: "error", title: (c.errors as Record<string, string>)[r.error ?? ""] ?? c.errors.generic });
    if (r.ok) reset();
  };

  const feedItemId = feedItem || lastFeed?.feedItemId || data.feeds[0]?.id || "";
  // 4a.3 : le profil du lot décide des mesures proposées (la collecte d'œufs seulement pour les pondeuses en production).
  const profile = batch ? data.profiles.find((x) => x.id === batch.profileId) : undefined;
  const measures = profile && batch ? measuresFor(profile, batch.state) : [];
  const animals = profile ? textIn(profile.countingUnit, lang) : c.units.birds;
  const eggsStd = eggs.total === null ? null : eggs.total - (eggs.broken ?? 0) - (eggs.down ?? 0);
  const mean = sample && weight ? (weight * 1000) / sample : null;
  const retro = data.organization.settings.retroWindowDays;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{j.title}</h1>
        <p className="text-body-md text-on-surface-variant">{j.lead}</p>
      </header>

      <div>
        <p className="mb-2 text-label-md font-semibold">{j.pen}</p>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {data.pens.map(({ p }) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === penId}
              onClick={() => (setPenId(p.id), setBatchId(""))}
              className={cn("inline-flex min-h-12 shrink-0 items-center rounded-full border px-5 text-label-lg font-semibold transition-app", p.id === penId ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest")}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {pen && pen.batches.length > 1 ? (
          <Field label={j.batch}>
            <Select value={batch?.id} onChange={(e) => setBatchId(e.target.value)}>
              {pen.batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} · {b.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          batch && (
            <div className="rounded-md bg-surface-low px-4 py-3">
              <p className="text-label-sm text-on-surface-variant">{j.batch}</p>
              <p className="font-mono font-semibold">{batch.code}</p>
              <p className="text-body-sm text-on-surface-variant">
                {batch.name} · {formatNumber(batch.currentCount, lang)} {animals}
              </p>
            </div>
          )
        )}
        <Field label={j.date} hint={f(j.dateHint, { n: retro })}>
          <Input type="date" value={date} min={addDays(today, -retro)} max={today} onChange={(e) => setDate(e.target.value || today)} />
        </Field>
      </div>

      {!batch ? (
        <EmptyState title={j.noBatch} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {measures.map((measure) => {
            const props = { title: textIn(measure.label, lang), status: statusOf(measure.code), busy: busy === measure.code, saveLabel: j.save };
            const sections: Record<MeasureKind, () => ReactNode> = {
              feed: () => (
                <Section icon={<Wheat className="size-5" />} {...props} onSave={() => save(measure, { feedItemId, feedKg: feedKg ?? lastFeed?.feedKg }, () => setFeedKg(null))}>
                  <Field label={j.feed.item}>
                    <Select value={feedItemId} onChange={(e) => setFeedItem(e.target.value)}>
                      {data.feeds.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <div>
                    <p className="mb-1.5 text-label-md font-semibold">{j.feed.qty}</p>
                    <NumberStepper label={j.feed.qty} value={feedKg} onChange={setFeedKg} suggested={lastFeed?.feedKg ?? null} unit="kg" step={5} />
                    {lastFeed && feedKg === null && <p className="mt-1.5 text-body-sm italic text-on-surface-variant">{f(j.feed.suggestion, { v: formatNumber(lastFeed.feedKg ?? 0, lang) })}</p>}
                  </div>
                </Section>
              ),
              eggs: () => (
                <Section
                  icon={<Egg className="size-5" />}
                  {...props}
                  onSave={() => {
                    if (eggsStd === null || eggsStd < 0) return toast({ kind: "error", title: j.eggs.invalid });
                    void save(measure, { eggsTotal: eggs.total!, eggsStandard: eggsStd, eggsBroken: eggs.broken ?? 0, eggsDowngraded: eggs.down ?? 0 }, () => setEggs({ total: null, broken: 0, down: 0 }));
                  }}
                >
                  <div>
                    <p className="mb-1.5 text-label-md font-semibold">{j.eggs.total}</p>
                    <NumberStepper label={j.eggs.total} value={eggs.total} onChange={(v) => setEggs({ ...eggs, total: v })} step={10} />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.eggs.broken}</p>
                      <NumberStepper label={j.eggs.broken} value={eggs.broken} onChange={(v) => setEggs({ ...eggs, broken: v })} />
                    </div>
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.eggs.downgraded}</p>
                      <NumberStepper label={j.eggs.downgraded} value={eggs.down} onChange={(v) => setEggs({ ...eggs, down: v })} />
                    </div>
                  </div>
                  <p className={cn("flex items-center justify-between rounded bg-surface-low px-4 py-3 font-mono", eggsStd !== null && eggsStd < 0 && "bg-error-container text-on-error-container")}>
                    <span className="font-sans text-label-md font-semibold">{j.eggs.standard}</span>
                    <span className="text-headline-sm">{eggsStd === null ? "—" : formatNumber(eggsStd, lang)}</span>
                  </p>
                </Section>
              ),
              mortality: () => (
                <Section
                  icon={<Skull className="size-5" />}
                  {...props}
                  onSave={() => {
                    if (!dead || !cause) return toast({ kind: "error", title: !dead ? c.errors.invalid_quantity : c.errors.cause_required });
                    if (dead / Math.max(1, batch.currentCount) > 0.05) return setConfirmDead(true);
                    void save(measure, { mortality: dead, mortalityCauseId: cause }, () => setDead(null));
                  }}
                >
                  <div>
                    <p className="mb-1.5 text-label-md font-semibold">{j.mortality.qty}</p>
                    <NumberStepper label={j.mortality.qty} value={dead} onChange={setDead} unit={animals} />
                  </div>
                  <Field label={j.mortality.cause} required>
                    <Select value={cause} onChange={(e) => setCause(e.target.value)}>
                      <option value="">—</option>
                      {data.causes.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <p className="text-body-sm text-on-surface-variant">{j.mortality.note}</p>
                </Section>
              ),
              water: () => (
                <Section
                  icon={<Droplets className="size-5" />}
                  {...props}
                  onSave={() => {
                    if (!waterNA && !water) return toast({ kind: "error", title: c.errors.invalid_quantity });
                    void save(measure, { waterL: waterNA ? "unavailable" : water! }, () => setWater(null));
                  }}
                >
                  {!waterNA && (
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.water.qty}</p>
                      <NumberStepper label={j.water.qty} value={water} onChange={setWater} unit="L" step={10} />
                    </div>
                  )}
                  <Checkbox label={j.water.unavailable} checked={waterNA} onChange={setWaterNA} />
                </Section>
              ),
              weighing: () => (
                <Section
                  icon={<Scale className="size-5" />}
                  {...props}
                  onSave={() => {
                    if (!sample || !weight) return toast({ kind: "error", title: c.errors.invalid_quantity });
                    void save(measure, { sampleSize: sample, sampleWeightKg: weight, method: j.weighing.methodDefault }, () => setWeight(null));
                  }}
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.weighing.sample}</p>
                      <NumberStepper label={j.weighing.sample} value={sample} onChange={setSample} />
                    </div>
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.weighing.weight}</p>
                      <NumberStepper label={j.weighing.weight} value={weight} onChange={setWeight} unit="kg" step={0.5} decimals={2} />
                    </div>
                  </div>
                  <p className="flex items-center justify-between rounded bg-surface-low px-4 py-3">
                    <span className="text-label-md font-semibold">{j.weighing.mean}</span>
                    <span className="font-mono text-headline-sm">{mean === null ? "—" : `${formatNumber(mean, lang)} g`}</span>
                  </p>
                </Section>
              ),
              observation: () => (
                <Section icon={<NotebookPen className="size-5" />} {...props} onSave={() => (note.trim() ? void save(measure, { note }, () => setNote("")) : toast({ kind: "error", title: c.states.required }))}>
                  <Field label={j.observation.text}>
                    <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={j.observation.placeholder} className="text-body-lg" />
                  </Field>
                </Section>
              ),
              // Mesure ajoutée par le business owner : une valeur chiffrée dans son unité, bornée par le profil.
              number: () => {
                const v = values[measure.code] ?? null;
                const bounds = measure.min !== undefined || measure.max !== undefined ? f(j.measure.bounds, { min: measure.min ?? "—", max: measure.max ?? "—", unit: measure.unit ?? "" }) : undefined;
                return (
                  <Section
                    icon={<Gauge className="size-5" />}
                    {...props}
                    onSave={() => {
                      if (v === null) return toast({ kind: "error", title: c.errors.invalid_quantity });
                      void save(measure, { value: v }, () => setValues({ ...values, [measure.code]: null }));
                    }}
                  >
                    <div>
                      <p className="mb-1.5 text-label-md font-semibold">{j.measure.value}</p>
                      <NumberStepper label={textIn(measure.label, lang)} value={v} onChange={(x) => setValues({ ...values, [measure.code]: x })} unit={measure.unit} decimals={1} />
                      {bounds && <p className="mt-1.5 text-body-sm text-on-surface-variant">{bounds}</p>}
                    </div>
                  </Section>
                );
              },
            };
            return <Fragment key={measure.code}>{sections[measure.kind]()}</Fragment>;
          })}
        </div>
      )}

      <Modal
        open={confirmDead}
        onClose={() => setConfirmDead(false)}
        title={f(j.mortality.confirmTitle, { n: dead ?? 0 })}
        footer={
          <>
            <Button variant="secondary" size="lg" onClick={() => setConfirmDead(false)}>
              {c.actions.cancel}
            </Button>
            <Button
              size="lg"
              variant="danger"
              onClick={() => {
                setConfirmDead(false);
                const measure = measures.find((x) => x.kind === "mortality");
                if (measure) void save(measure, { mortality: dead!, mortalityCauseId: cause }, () => setDead(null));
              }}
            >
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{batch && f(j.mortality.confirmBody, { pct: formatNumber(((dead ?? 0) / Math.max(1, batch.currentCount)) * 100, lang, 1), batch: batch.code })}</p>
      </Modal>
    </div>
  );
}
