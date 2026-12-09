"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { AlertTriangle, Boxes, CloudOff, Coins, HeartPulse, Layers3, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { EASE, Eyebrow, MaskLines } from "./motion";

type Key = "lots" | "cmp" | "losses" | "health" | "profit" | "offline";
const KEYS: Key[] = ["lots", "cmp", "losses", "health", "profit", "offline"];
const ICONS: Record<Key, ReactNode> = {
  lots: <Layers3 className="size-5" />,
  cmp: <Boxes className="size-5" />,
  losses: <Coins className="size-5" />,
  health: <HeartPulse className="size-5" />,
  profit: <TrendingUp className="size-5" />,
  offline: <CloudOff className="size-5" />,
};

function Screen({ k }: { k: Key }) {
  const { m } = useT(landing);
  const s = m.benefits.screen;
  const row = (label: string, value: ReactNode, strong?: boolean) => (
    <div className="flex items-center justify-between border-b border-outline-variant py-2.5 text-body-md last:border-0">
      <span className="text-on-surface-variant">{label}</span>
      <span className={cn("font-mono", strong && "font-semibold text-on-surface")}>{value}</span>
    </div>
  );
  switch (k) {
    case "lots":
      return (
        <div>
          <span className="inline-flex h-6 items-center rounded-full bg-success-container px-2.5 text-label-sm font-semibold text-on-success-container">{s.inProduction}</span>
          <p className="mt-3 font-mono text-label-md text-on-surface-variant">{s.lotCode}</p>
          <p className="font-serif text-headline-md">{s.lotName}</p>
          <div className="mt-4">
            {row(s.headcount, "1 412", true)}
            {row(s.age, "S30")}
            {row(s.category, s.layer)}
          </div>
          <div className="mt-4 flex h-16 items-end gap-1">
            {[62, 70, 76, 81, 84, 86, 85, 83, 84, 82].map((h, i) => (
              <span key={i} className="flex-1 rounded-t bg-terracotta/80" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      );
    case "cmp":
      return (
        <div>
          <p className="font-serif text-headline-md">{s.stock}</p>
          <p className="mt-1 text-body-md text-on-surface-variant">{s.stockIn}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-md bg-surface-low p-3">
              <p className="text-label-sm text-on-surface-variant">{s.cmpBefore}</p>
              <p className="font-mono text-headline-sm">318 FCFA</p>
            </div>
            <div className="rounded-md bg-secondary-container p-3 text-on-secondary-container">
              <p className="text-label-sm">{s.cmpAfter}</p>
              <p className="font-mono text-headline-sm">327 FCFA</p>
            </div>
          </div>
          <p className="mt-4 rounded bg-surface-low px-3 py-2 font-mono text-body-sm">CMP′ = (Q×CMP + q×c) / (Q+q)</p>
        </div>
      );
    case "losses":
      return (
        <div>
          <p className="font-serif text-headline-md">{s.loss}</p>
          <p className="mt-1 text-body-md text-on-surface-variant">{s.lossDetail}</p>
          <div className="mt-5">{row(s.lossValue, "15 750 FCFA", true)}</div>
          <span className="mt-4 inline-flex h-6 items-center gap-1 rounded-full bg-warning-container px-2.5 text-label-sm font-semibold text-on-warning-container">
            <AlertTriangle className="size-3.5" /> {s.awaiting}
          </span>
        </div>
      );
    case "health":
      return (
        <div className="rounded-md border border-error/30 bg-error-container/50 p-4">
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-error px-2.5 text-label-sm font-semibold text-on-error">
            <AlertTriangle className="size-3.5" /> {s.critical}
          </span>
          <p className="mt-3 font-serif text-headline-sm">{s.alert}</p>
          <p className="mt-1 text-body-md">{s.alertDetail}</p>
          <span className="mt-4 inline-flex h-10 items-center rounded border border-outline bg-surface-lowest px-4 text-label-md font-semibold">{s.acknowledge}</span>
        </div>
      );
    case "profit":
      return (
        <div>
          <div className="flex items-center justify-between">
            <p className="font-serif text-headline-md">{s.profit}</p>
            <span className="rounded-full border border-dashed border-outline px-2 py-0.5 text-label-sm text-on-surface-variant">{s.provisional}</span>
          </div>
          <p className="mt-2 font-mono text-display-lg text-success">+ 1 060 000</p>
          <div className="mt-3">
            {row(s.revenue, "4 380 000 FCFA")}
            {row(s.costs, "3 320 000 FCFA")}
          </div>
        </div>
      );
    case "offline":
      return (
        <div>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-warning-container px-3 text-label-sm font-semibold text-on-warning-container">
            <CloudOff className="size-3.5" /> {s.offline}
          </span>
          <p className="mt-4 font-serif text-headline-md">{s.queue}</p>
          <p className="mt-1 text-body-md text-on-surface-variant">{s.queueDetail}</p>
          <ul className="mt-4 space-y-2">
            {[s.q1, s.q2, s.q3].map((x) => (
              <li key={x} className="flex items-center justify-between rounded-md border border-outline-variant px-3 py-2 text-body-md">
                {x}
                <span className="rounded-full bg-tertiary-container px-2 text-label-sm font-semibold text-on-tertiary-container">{s.pending}</span>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

function BenefitItem({ k, index, active, onActive }: { k: Key; index: number; active: boolean; onActive: (i: number) => void }) {
  const { m } = useT(landing);
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);
  return (
    <li ref={ref} className="py-10 md:min-h-[46vh] md:py-0 md:flex md:items-center">
      <div className={cn("transition-opacity duration-500 md:max-w-md", active ? "opacity-100" : "md:opacity-35")}>
        <div className="flex items-center gap-3">
          <span className={cn("flex size-11 items-center justify-center rounded-full border transition-colors duration-500", active ? "border-terracotta bg-terracotta text-white" : "border-outline-variant text-on-surface-variant")}>{ICONS[k]}</span>
          <span className="font-mono text-label-sm text-on-surface-variant">0{index + 1} / 06</span>
        </div>
        <h3 className="mt-4 font-serif text-[2rem] font-bold leading-tight tracking-tight">{m.benefits.items[k].title}</h3>
        <p className="mt-3 text-body-lg text-on-surface-variant">{m.benefits.items[k].body}</p>
        <div className="mt-6 rounded-lg border border-outline-variant bg-surface-lowest p-5 md:hidden">
          <Screen k={k} />
        </div>
      </div>
    </li>
  );
}

export function Benefits() {
  const { m } = useT(landing);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  return (
    <section className="relative bg-surface-low py-28">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Eyebrow>{m.benefits.eyebrow}</Eyebrow>
        <MaskLines className="mt-5 max-w-3xl font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold leading-[1] tracking-[-0.03em]" lines={[m.benefits.title]} />
        <div className="mt-10 grid md:grid-cols-12 md:gap-10">
          <ol className="md:col-span-6">
            {KEYS.map((k, i) => (
              <BenefitItem key={k} k={k} index={i} active={active === i} onActive={setActive} />
            ))}
          </ol>
          <div className="hidden md:col-span-6 md:block">
            <div className="sticky top-[14vh] flex h-[72vh] items-center justify-center">
              <div className="relative w-full max-w-[420px]">
                <div className="absolute -inset-6 rounded-[40px] bg-terracotta/10 blur-2xl" aria-hidden />
                <div className="relative rounded-[34px] border border-outline-variant bg-surface-lowest p-3 shadow-[0_40px_80px_-30px_rgba(32,27,20,0.35)]">
                  <div className="mb-3 flex items-center justify-between px-3 pt-1 font-mono text-label-sm text-on-surface-variant">
                    <span>07:42</span>
                    <span className="h-1.5 w-16 rounded-full bg-surface-highest" />
                    <span>FarMan</span>
                  </div>
                  <div className="relative min-h-[360px] overflow-hidden rounded-[24px] bg-surface p-6">
                    <AnimatePresence mode="wait">
                      <motion.div key={KEYS[active]} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, filter: "blur(6px)" }} transition={{ duration: 0.45, ease: EASE }}>
                        <Screen k={KEYS[active]} />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div className="mt-3 flex justify-center gap-1.5 pb-1">
                    {KEYS.map((k, i) => (
                      <span key={k} className={cn("h-1.5 rounded-full transition-all duration-500", i === active ? "w-6 bg-terracotta" : "w-1.5 bg-outline-variant")} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
