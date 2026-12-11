"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowRight, CheckCircle2, Clock, Egg, Skull, Wheat } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { EASE, Eyebrow, MaskLines, Magnetic } from "./motion";

function FieldTicket() {
  const { m } = useT(landing);
  const t = m.hero.ticket;
  const [synced, setSynced] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const id = setTimeout(() => setSynced(true), reduce ? 0 : 2600);
    return () => clearTimeout(id);
  }, [reduce]);
  return (
    <div className="w-[300px] rounded-lg border border-outline-variant bg-surface-lowest/95 p-4 shadow-[0_30px_60px_-20px_rgba(32,27,20,0.35)] backdrop-blur sm:w-[340px]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-label-sm uppercase tracking-[0.14em] text-on-surface-variant">{t.label}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={synced ? "s" : "p"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-label-sm font-semibold ${synced ? "bg-success-container text-on-success-container" : "bg-tertiary-container text-on-tertiary-container"}`}
          >
            {synced ? <CheckCircle2 className="size-3.5" /> : <Clock className="size-3.5" />}
            {synced ? t.synced : t.pending}
          </motion.span>
        </AnimatePresence>
      </div>
      <p className="mt-3 font-serif text-headline-sm">{t.title}</p>
      <p className="font-mono text-body-sm text-on-surface-variant">
        {t.batch} · {t.age}
      </p>
      <ul className="mt-3 divide-y divide-outline-variant border-y border-outline-variant text-body-md">
        <li className="flex items-center gap-2 py-2">
          <Wheat className="size-4 text-terracotta" /> {t.feed}
          <span className="ml-auto font-mono font-semibold">162 kg</span>
        </li>
        <li className="flex items-center gap-2 py-2">
          <Egg className="size-4 text-terracotta" /> {t.eggs}
          <span className="ml-auto text-right font-mono font-semibold">
            1 230 <span className="block text-body-sm font-normal text-on-surface-variant">{t.broken}</span>
          </span>
        </li>
        <li className="flex items-center gap-2 py-2">
          <Skull className="size-4 text-terracotta" /> {t.mortality}
          <span className="ml-auto text-right font-mono font-semibold">
            1 <span className="block text-body-sm font-normal text-on-surface-variant">{t.cause}</span>
          </span>
        </li>
      </ul>
      <p className="mt-3 rounded bg-surface-low px-2.5 py-2 font-mono text-body-sm text-on-surface">{t.rate}</p>
    </div>
  );
}

export function Hero() {
  const { m } = useT(landing);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The photo frame opens up as the visitor scrolls: inset shrinks, radius flattens.
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "10%"]);
  const ticketY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -140]);
  const clip = useTransform(scrollYProgress, (v) => {
    if (reduce) return "inset(0% 0% 0% 0% round 24px)";
    const t = Math.min(1, v / 0.55);
    return `inset(0% ${(6 * (1 - t)).toFixed(2)}% 0% ${(6 * (1 - t)).toFixed(2)}% round ${Math.round(28 * (1 - t))}px)`;
  });

  return (
    <section ref={ref} className="relative bg-surface pt-[112px]">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
              <Eyebrow>{m.hero.eyebrow}</Eyebrow>
            </motion.div>
            <MaskLines
              immediate
              delay={0.1}
              as="h1"
              className="mt-6 font-serif text-[clamp(3rem,8.4vw,7.6rem)] font-bold leading-[0.95] tracking-[-0.035em] text-navy dark:text-on-surface"
              lines={[m.hero.title1, <em key="t2" className="font-normal italic text-terracotta">{m.hero.title2}</em>]}
            />
          </div>
          <motion.div className="lg:col-span-4 lg:pb-4" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}>
            <p className="text-body-lg text-on-surface-variant md:text-[1.075rem] md:leading-7">{m.hero.lead}</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link href="/demo" className="group inline-flex h-12 items-center gap-2 rounded-full bg-navy pl-6 pr-2 font-semibold text-white transition-colors hover:bg-[#1a2b3f]">
                  {m.hero.demo}
                  <span className="flex size-8 items-center justify-center rounded-full bg-terracotta transition-transform duration-300 group-hover:rotate-[-45deg]">
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
              </Magnetic>
              <Magnetic>
                <Link href="/inscription" className="inline-flex h-12 items-center rounded-full border border-outline px-6 font-semibold text-on-surface transition-colors hover:border-on-surface">
                  {m.hero.create}
                </Link>
              </Magnetic>
            </div>
            <p className="mt-4 font-mono text-body-sm text-on-surface-variant">{m.hero.note}</p>
          </motion.div>
        </div>
      </div>

      <div className="relative mt-12 md:mt-16">
        <motion.div style={{ clipPath: clip }} className="relative h-[68vh] min-h-[420px] overflow-hidden md:h-[86vh]">
          <motion.div style={{ y: imgY }} className="absolute inset-[-8%_0]">
            <Image src="/images/barn-surrounded-by-trees.webp" alt={m.hero.photoAlt} fill priority sizes="100vw" className="photo-grade object-cover" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#17130c]/55 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-label-sm uppercase tracking-[0.2em] text-white/80 md:flex">
            <ArrowDown className="size-4 animate-bounce" /> {m.hero.scroll}
          </div>
        </motion.div>
        <motion.div style={{ y: ticketY }} className="relative z-10 mx-auto -mt-24 w-fit md:absolute md:bottom-[-56px] md:right-[9%] md:mt-0">
          <motion.div initial={reduce ? false : { opacity: 0, y: 40, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.7 }}>
            <FieldTicket />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
