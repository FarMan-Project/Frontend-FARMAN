"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { CheckCircle2 } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { Eyebrow, MaskLines, Reveal } from "./motion";

function ProblemCard({ index, title, note, fix, row, before, after }: { index: number; title: string; note: string; fix: string; row: string; before: string; after: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 45%"] });
  const tilt = [-5, 3.5, -3][index];
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [tilt, 0]);
  const noteOpacity = useTransform(scrollYProgress, [0.45, 0.85], reduce ? [0, 0] : [1, 0]);
  const rowOpacity = useTransform(scrollYProgress, [0.55, 0.95], reduce ? [1, 1] : [0, 1]);
  const rowY = useTransform(scrollYProgress, [0.55, 0.95], reduce ? [0, 0] : [14, 0]);

  return (
    <motion.div ref={ref} style={{ rotate }} className="relative flex min-h-[380px] flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
      <div className="flex items-center justify-between border-b border-outline-variant px-5 py-3">
        <span className="font-mono text-label-sm text-on-surface-variant">0{index + 1}</span>
        <span className="font-mono text-label-sm uppercase tracking-[0.16em] text-on-surface-variant">{before} → {after}</span>
      </div>
      <div className="relative flex-1">
        <motion.div style={{ opacity: noteOpacity }} className="paper absolute inset-0 flex flex-col justify-center px-6">
          <p className="-rotate-2 font-serif text-[1.9rem] italic leading-snug text-navy/80 dark:text-on-surface/80">« {note} »</p>
          <span className="mt-4 h-0.5 w-24 rotate-[-4deg] rounded bg-terracotta/60" aria-hidden />
        </motion.div>
        <motion.div style={{ opacity: rowOpacity, y: rowY }} className="absolute inset-0 flex flex-col justify-end gap-3 p-6">
          <div className="rounded-md border border-outline-variant bg-surface-low p-3 font-mono text-body-sm">
            <span className="mb-1 flex items-center gap-1.5 text-label-sm font-semibold text-success">
              <CheckCircle2 className="size-3.5" /> {after}
            </span>
            {row}
          </div>
          <p className="text-body-lg text-on-surface">{fix}</p>
        </motion.div>
      </div>
      <h3 className="border-t border-outline-variant px-5 py-4 font-serif text-headline-sm leading-snug">{title}</h3>
    </motion.div>
  );
}

export function Problems() {
  const { m } = useT(landing);
  const p = m.problems;
  return (
    <section className="relative bg-surface pb-28 pt-40 md:pt-48">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow>{p.eyebrow}</Eyebrow>
            <MaskLines className="mt-5 font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold leading-[1] tracking-[-0.03em]" lines={[p.title]} />
          </div>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="text-body-lg text-on-surface-variant">{p.lead}</p>
          </Reveal>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {(["a", "b", "c"] as const).map((k, i) => (
            <ProblemCard key={k} index={i} {...p.items[k]} before={p.before} after={p.after} />
          ))}
        </div>
      </div>
    </section>
  );
}
