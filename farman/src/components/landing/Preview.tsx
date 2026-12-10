"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, CloudOff, Egg, Loader2, Wheat, Wifi } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { TrendArea } from "@/components/data/Charts";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { EASE, Eyebrow, MaskLines, Reveal } from "./motion";

type Tab = "owner" | "supervisor" | "offline";

const sampleSeries = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 10, 1 + i));
  return { date: d.toISOString().slice(0, 10), eggs: Math.round(2380 + Math.sin(i / 3) * 70 + i * 6) };
});

function OwnerPreview() {
  const { m } = useT(landing);
  const o = m.preview.owner;
  const kpis = [
    { l: o.kpiHeadcount, v: "5 841" },
    { l: o.kpiLaying, v: "84,1 %" },
    { l: o.kpiMortality, v: "1,8 %" },
    { l: o.kpiResult, v: "+ 1,06 M", provisional: true },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="grid grid-cols-2 gap-3 lg:col-span-12 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="rounded-md border border-outline-variant bg-surface-lowest p-4">
            <p className="text-label-md font-semibold text-on-surface-variant">{k.l}</p>
            <p className="mt-2 font-mono text-headline-lg">{k.v}</p>
            {k.provisional && <span className="mt-1 inline-block rounded-full border border-dashed border-outline px-2 text-label-sm text-on-surface-variant">{m.benefits.screen.provisional}</span>}
          </div>
        ))}
      </div>
      <div className="rounded-md border border-outline-variant bg-surface-lowest p-4 lg:col-span-8">
        <p className="mb-2 text-label-md font-semibold text-on-surface-variant">{o.chart}</p>
        <TrendArea data={sampleSeries} dataKey="eggs" name={o.chart} height={200} />
      </div>
      <div className="rounded-md border border-outline-variant bg-surface-lowest p-4 lg:col-span-4">
        <p className="mb-3 text-label-md font-semibold text-on-surface-variant">{o.alerts}</p>
        {[o.alert1, o.alert2].map((a, i) => (
          <div key={a} className={cn("mb-2 flex items-start gap-2 rounded-md p-3 text-body-md", i === 0 ? "bg-warning-container text-on-warning-container" : "bg-error-container text-on-error-container")}>
            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {a}
          </div>
        ))}
      </div>
    </div>
  );
}

function SupervisorPreview() {
  const { m } = useT(landing);
  const s = m.preview.supervisor;
  const [feed, setFeed] = useState<number | null>(null);
  const [eggs, setEggs] = useState<number | null>(1218);
  const pens = [
    { n: "Bâtiment A1", st: s.done, tone: "bg-success-container text-on-success-container" },
    { n: "Bâtiment A2", st: s.due, tone: "bg-surface-highest text-on-surface-variant" },
    { n: "Enclos C1", st: s.late, tone: "bg-warning-container text-on-warning-container" },
  ];
  return (
    <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2">
      <div className="mx-auto w-full max-w-[340px] rounded-[36px] border border-outline-variant bg-surface-lowest p-3 shadow-[0_30px_60px_-30px_rgba(32,27,20,0.4)]">
        <div className="rounded-[26px] bg-surface p-5">
          <p className="text-body-md text-on-surface-variant">{s.hello}</p>
          <p className="font-serif text-headline-md">{s.day}</p>
          <ul className="mt-4 space-y-2">
            {pens.map((p) => (
              <li key={p.n} className="flex items-center justify-between rounded-md border border-outline-variant bg-surface-lowest px-3 py-3">
                <span className="font-semibold">{p.n}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-label-sm font-semibold", p.tone)}>{p.st}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-label-md font-semibold">
            <Wheat className="size-4 text-terracotta" /> {s.feed} · Bâtiment A2
          </p>
          <NumberStepper label={s.feed} value={feed} onChange={setFeed} suggested={160} unit="kg" step={5} />
          <p className="mt-1 text-body-sm italic text-on-surface-variant">{s.suggestion}</p>
        </div>
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-label-md font-semibold">
            <Egg className="size-4 text-terracotta" /> {s.eggs}
          </p>
          <NumberStepper label={s.eggs} value={eggs} onChange={setEggs} step={10} />
        </div>
        <button type="button" className="h-12 w-full rounded bg-primary font-semibold text-on-primary">
          {s.save}
        </button>
      </div>
    </div>
  );
}

type DemoStatus = "pending" | "sending" | "confirmed";

function OfflinePreview() {
  const { m, f } = useT(landing);
  const o = m.preview.offline;
  const reduce = useReducedMotion();
  const [online, setOnline] = useState(true);
  const [entries, setEntries] = useState<{ id: number; label: string; status: DemoStatus }[]>([]);
  const counter = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const deliver = (ids: number[]) => {
    ids.forEach((id, i) => {
      timers.current.push(setTimeout(() => setEntries((xs) => xs.map((x) => (x.id === id ? { ...x, status: "sending" as DemoStatus } : x))), 300 + i * 600));
      timers.current.push(setTimeout(() => setEntries((xs) => xs.map((x) => (x.id === id ? { ...x, status: "confirmed" as DemoStatus } : x))), 800 + i * 600));
    });
  };
  const record = () => {
    counter.current += 1;
    const id = counter.current;
    setEntries((xs) => [{ id, label: f(o.entry, { n: ((id - 1) % 3) + 1 }), status: "pending" as DemoStatus }, ...xs].slice(0, 5));
    if (online) deliver([id]);
  };
  const toggle = () => {
    const next = !online;
    setOnline(next);
    if (next) deliver(entries.filter((e) => e.status === "pending").map((e) => e.id).reverse());
  };
  const pending = entries.filter((e) => e.status !== "confirmed").length;
  const pill: Record<DemoStatus, { cls: string; icon: React.ReactNode; text: string }> = {
    pending: { cls: "bg-tertiary-container text-on-tertiary-container", icon: <Clock className="size-3.5" />, text: o.pending },
    sending: { cls: "bg-primary-container text-on-primary-container", icon: <Loader2 className="size-3.5 animate-spin" />, text: o.sending },
    confirmed: { cls: "bg-success-container text-on-success-container", icon: <CheckCircle2 className="size-3.5" />, text: o.confirmed },
  };
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-5">
      <div className="md:col-span-2">
        <p className="text-body-lg text-on-surface-variant">{o.hint}</p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={toggle} className={cn("inline-flex h-12 items-center justify-center gap-2 rounded border font-semibold transition-colors", online ? "border-outline bg-surface-lowest hover:bg-surface-low" : "border-success bg-success text-on-success")}>
            {online ? <CloudOff className="size-4" /> : <Wifi className="size-4" />}
            {online ? o.cut : o.restore}
          </button>
          <button type="button" onClick={record} className="inline-flex h-12 items-center justify-center gap-2 rounded bg-primary font-semibold text-on-primary">
            <Egg className="size-4" /> {o.record}
          </button>
        </div>
      </div>
      <div className="rounded-lg border border-outline-variant bg-surface-lowest md:col-span-3">
        <div className={cn("flex items-center justify-between rounded-t-lg border-b px-4 py-3 transition-colors", online ? "border-outline-variant" : "border-warning bg-warning-container text-on-warning-container")}>
          <span className="inline-flex items-center gap-2 font-semibold">
            {online ? <Wifi className="size-4" /> : <CloudOff className="size-4" />}
            {online ? o.online : o.offline}
          </span>
          {pending > 0 && <span className="rounded-full bg-tertiary px-2 font-mono text-label-sm text-on-tertiary">{f(o.counter, { n: pending })}</span>}
        </div>
        <ul className="min-h-[240px] space-y-2 p-4">
          {entries.length === 0 && <li className="py-16 text-center text-body-md text-on-surface-variant">{o.empty}</li>}
          <AnimatePresence initial={false}>
            {entries.map((e) => (
              <motion.li key={e.id} layout={!reduce} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="flex items-center justify-between rounded-md border border-outline-variant px-3 py-3">
                <span className="text-body-md font-semibold">{e.label}</span>
                <span className={cn("inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-label-sm font-semibold", pill[e.status].cls)}>
                  {pill[e.status].icon}
                  {pill[e.status].text}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
}

export function Preview() {
  const { m } = useT(landing);
  const [tab, setTab] = useState<Tab>("owner");
  const tabs: Tab[] = ["owner", "supervisor", "offline"];
  return (
    <section className="bg-surface py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow>{m.preview.eyebrow}</Eyebrow>
            <MaskLines className="mt-5 font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold leading-[1] tracking-[-0.03em]" lines={[m.preview.title]} />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="text-body-lg text-on-surface-variant">{m.preview.lead}</p>
          </Reveal>
        </div>
        <Reveal className="mt-12">
          <div className="rounded-[28px] border border-outline-variant bg-surface-low p-3 md:p-5">
            <div role="tablist" className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-full border border-outline-variant bg-surface-lowest p-1 md:w-fit">
              {tabs.map((t) => (
                <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("relative h-10 shrink-0 rounded-full px-5 text-label-lg font-semibold transition-colors", tab === t ? "text-on-primary" : "text-on-surface-variant hover:text-on-surface")}>
                  {tab === t && <motion.span layoutId="preview-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.35, ease: EASE }} />}
                  <span className="relative">{m.preview.tabs[t]}</span>
                </button>
              ))}
            </div>
            <div role="tabpanel" className="rounded-[20px] bg-surface p-4 md:p-8">
              <AnimatePresence mode="wait">
                <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                  {tab === "owner" ? <OwnerPreview /> : tab === "supervisor" ? <SupervisorPreview /> : <OfflinePreview />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
        <div className="mt-8 flex justify-center">
          <Link href="/demo" className="group inline-flex items-center gap-2 font-semibold text-on-surface">
            <span className="border-b border-on-surface pb-0.5">{m.preview.cta}</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
