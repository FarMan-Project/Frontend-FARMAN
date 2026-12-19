"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Ban,
  Boxes,
  Building2,
  CalendarCheck2,
  ClipboardPen,
  CloudOff,
  Coins,
  Cpu,
  Egg,
  Globe2,
  HeartPulse,
  Landmark,
  Layers3,
  LayoutGrid,
  Lock,
  PauseCircle,
  Plus,
  Smartphone,
  Store,
  Stethoscope,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { features } from "@/lib/i18n/messages/pages";
import { PageIntro } from "@/components/site/PageIntro";
import { EASE, Reveal } from "@/components/landing/motion";

type Role = "owner" | "supervisor" | "platform";
const ICONS: Record<string, React.ReactNode> = {
  organisation: <LayoutGrid />,
  lots: <Layers3 />,
  stocks: <Boxes />,
  sales: <Store />,
  health: <HeartPulse />,
  profit: <TrendingUp />,
  day: <CalendarCheck2 />,
  journal: <ClipboardPen />,
  install: <Egg />,
  losses: <Coins />,
  offline: <CloudOff />,
  organizations: <Building2 />,
  provision: <Plus />,
  suspend: <PauseCircle />,
  isolation: <Lock />,
  i18n: <Globe2 />,
  pwa: <Smartphone />,
};

export function FeaturesView() {
  const { m } = useT(features);
  const params = useSearchParams();
  const initial = (["owner", "supervisor", "platform"] as Role[]).includes(params.get("role") as Role) ? (params.get("role") as Role) : "owner";
  const [role, setRole] = useState<Role>(initial);
  const modules = m.roles[role].modules as Record<string, { title: string; body: string }>;
  const out = [
    { k: "iot", icon: <Cpu /> },
    { k: "hr", icon: <UsersRound /> },
    { k: "accounting", icon: <Landmark /> },
    { k: "diagnosis", icon: <Stethoscope /> },
  ] as const;
  return (
    <>
      <PageIntro eyebrow={m.eyebrow} title={m.title} lead={m.lead} image="/images/hen-walking.webp" />
      <section className="bg-surface pb-24">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div role="tablist" className="no-scrollbar flex w-full gap-1 overflow-x-auto rounded-full border border-outline-variant bg-surface-lowest p-1 md:w-fit">
            {(Object.keys(m.tabs) as Role[]).map((r) => (
              <button key={r} role="tab" type="button" aria-selected={role === r} onClick={() => setRole(r)} className={cn("relative h-11 shrink-0 rounded-full px-6 text-label-lg font-semibold transition-colors", role === r ? "text-on-primary" : "text-on-surface-variant hover:text-on-surface")}>
                {role === r && <motion.span layoutId="feat-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.35, ease: EASE }} />}
                <span className="relative">{m.tabs[r]}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={role} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }}>
              <p className="mt-8 max-w-2xl font-serif text-headline-md">{m.roles[role].intro}</p>
              <ul className="mt-10 grid gap-px overflow-hidden rounded-[22px] border border-outline-variant bg-outline-variant sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(modules).map(([k, mod], i) => (
                  <li key={k} className="group relative bg-surface-lowest p-7 transition-colors hover:bg-surface-low">
                    <div className="flex items-center justify-between">
                      <span className="flex size-12 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container transition-transform duration-500 group-hover:-rotate-6 [&>svg]:size-5">{ICONS[k]}</span>
                      <span className="font-mono text-label-sm text-on-surface-variant">0{i + 1}</span>
                    </div>
                    <h3 className="mt-6 font-serif text-headline-md">{mod.title}</h3>
                    <p className="mt-2 text-body-lg text-on-surface-variant">{mod.body}</p>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
      <section className="bg-surface-low py-24">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-error-container text-on-error-container">
                <Ban className="size-5" />
              </span>
              <h2 className="font-serif text-[clamp(2rem,4vw,3.2rem)] font-bold leading-tight">{m.outTitle}</h2>
            </div>
            <p className="mt-3 text-body-lg text-on-surface-variant">{m.outLead}</p>
          </Reveal>
          <ul className="mt-10 grid gap-4 md:grid-cols-4">
            {out.map((o, i) => (
              <Reveal key={o.k} delay={i * 0.06}>
                <li className="h-full rounded-[18px] border border-dashed border-outline bg-surface p-6">
                  <span className="text-on-surface-variant [&>svg]:size-6">{o.icon}</span>
                  <h3 className="mt-4 font-serif text-headline-sm">{m.out[o.k].title}</h3>
                  <p className="mt-2 text-body-md text-on-surface-variant">{m.out[o.k].body}</p>
                </li>
              </Reveal>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/demo" className="inline-flex h-12 items-center rounded-full bg-navy px-6 font-semibold text-white">
              {m.cta.demo}
            </Link>
            <Link href="/inscription" className="inline-flex h-12 items-center rounded-full border border-outline px-6 font-semibold">
              {m.cta.create}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
