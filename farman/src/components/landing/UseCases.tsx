"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { Eyebrow, MaskLines } from "./motion";

const IMG = { layers: "/images/hens-grass.webp", broilers: "/images/hens-feeder.webp", chicks: "/images/hen-portrait.webp" } as const;
type K = keyof typeof IMG;

export function UseCases() {
  const { m } = useT(landing);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<K | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 });
  const sy = useSpring(y, { stiffness: 260, damping: 28 });
  const keys = Object.keys(IMG) as K[];
  return (
    <section className="bg-surface pb-28 pt-8">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Eyebrow>{m.useCases.eyebrow}</Eyebrow>
        <MaskLines className="mt-5 font-serif text-[clamp(2.4rem,5.4vw,4.6rem)] font-bold leading-[1] tracking-[-0.03em]" lines={[m.useCases.title]} />
        <div
          ref={box}
          className="relative mt-12 hidden md:block"
          onPointerMove={(e) => {
            const r = box.current!.getBoundingClientRect();
            x.set(e.clientX - r.left);
            y.set(e.clientY - r.top);
          }}
          onPointerLeave={() => setHover(null)}
        >
          <ul className="border-t border-outline-variant">
            {keys.map((k, i) => (
              <li key={k} onPointerEnter={() => setHover(k)} className="group grid grid-cols-12 items-center gap-6 border-b border-outline-variant py-9">
                <span className="col-span-1 font-mono text-label-md text-on-surface-variant">0{i + 1}</span>
                <h3 className="col-span-6 font-serif text-[clamp(2.2rem,4.4vw,4rem)] font-bold leading-none tracking-tight transition-transform duration-500 group-hover:translate-x-4">{m.useCases.items[k].title}</h3>
                <p className="col-span-4 text-body-lg text-on-surface-variant">{m.useCases.items[k].body}</p>
                <ArrowUpRight className="col-span-1 size-7 justify-self-end text-terracotta transition-transform duration-500 group-hover:rotate-45" />
              </li>
            ))}
          </ul>
          <AnimatePresence>
            {hover && !reduce && (
              <motion.div key="cursor-img" style={{ x: sx, y: sy }} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.25 }} className="pointer-events-none absolute left-0 top-0 z-10 -ml-[150px] -mt-[110px] h-[220px] w-[300px] overflow-hidden rounded-[18px] shadow-2xl">
                <AnimatePresence mode="popLayout">
                  <motion.div key={hover} initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                    <Image src={IMG[hover]} alt={m.useCases.items[hover].alt} fill sizes="300px" className="photo-grade object-cover" />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <ul className="mt-10 grid gap-6 md:hidden">
          {keys.map((k) => (
            <li key={k} className="overflow-hidden rounded-[22px] border border-outline-variant bg-surface-lowest">
              <div className="relative aspect-[16/10]">
                <Image src={IMG[k]} alt={m.useCases.items[k].alt} fill sizes="100vw" className="photo-grade object-cover" />
              </div>
              <div className="p-5">
                <h3 className="font-serif text-[1.75rem] font-bold">{m.useCases.items[k].title}</h3>
                <p className="mt-1 text-body-lg text-on-surface-variant">{m.useCases.items[k].body}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl font-mono text-body-sm text-on-surface-variant">{m.useCases.honesty}</p>
          <Link href="/fonctionnalites" className="group inline-flex items-center gap-2 font-semibold">
            <span className="border-b border-on-surface pb-0.5">{m.useCases.cta}</span>
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
