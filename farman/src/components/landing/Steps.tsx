"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { Eyebrow, MaskLines } from "./motion";

const IMAGES = ["/images/field-rows.webp", "/images/eggs-hands.webp", "/images/hens-grass.webp"];

export function Steps() {
  const { m } = useT(landing);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], reduce ? ["0%", "0%"] : ["0%", "-66.666%"]);
  const line = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);
  const items = (["a", "b", "c"] as const).map((k) => m.steps.items[k]);

  return (
    <section aria-labelledby="steps-title" className="bg-navy text-white">
      {/* Desktop: vertical scroll drives a horizontal track. */}
      <div ref={ref} className="relative hidden md:block" style={{ height: reduce ? "auto" : "300vh" }}>
        <div className={reduce ? "" : "sticky top-0 h-dvh overflow-hidden"}>
          <div className="mx-auto flex h-full max-w-[1400px] flex-col px-10 pt-28">
            <div className="flex items-end justify-between gap-10">
              <div>
                <Eyebrow light>{m.steps.eyebrow}</Eyebrow>
                <MaskLines className="mt-5 font-serif text-[clamp(2.4rem,5vw,4.4rem)] font-bold leading-[1] tracking-[-0.03em]" lines={[m.steps.title]} />
              </div>
              <div className="mb-3 h-px w-72 bg-white/15">
                <motion.div style={{ scaleX: line }} className="h-px origin-left bg-terracotta" />
              </div>
            </div>
            <div className="relative mt-12 flex-1 overflow-hidden">
              <motion.ol style={{ x }} className="flex h-full w-[300%]">
                {items.map((it, i) => (
                  <li key={it.title} className="grid h-full w-1/3 grid-cols-12 gap-10 pb-16 pr-10">
                    <div className="col-span-5 flex flex-col justify-center">
                      <span className="font-mono text-[7rem] leading-none text-terracotta/90">0{i + 1}</span>
                      <h3 className="mt-6 font-serif text-[3rem] font-bold leading-tight">{it.title}</h3>
                      <p className="mt-4 max-w-md text-[1.075rem] leading-7 text-white/75">{it.body}</p>
                    </div>
                    <div className="relative col-span-7 overflow-hidden rounded-[28px]">
                      <Image src={IMAGES[i]} alt={it.alt} fill sizes="55vw" className="photo-grade object-cover" />
                    </div>
                  </li>
                ))}
              </motion.ol>
            </div>
          </div>
        </div>
      </div>
      {/* Mobile: a calm vertical sequence. */}
      <div className="px-5 py-24 md:hidden">
        <Eyebrow light>{m.steps.eyebrow}</Eyebrow>
        <h2 id="steps-title" className="mt-5 font-serif text-[2.6rem] font-bold leading-[1.02] tracking-tight">
          {m.steps.title}
        </h2>
        <ol className="mt-12 space-y-14">
          {items.map((it, i) => (
            <li key={it.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[22px]">
                <Image src={IMAGES[i]} alt={it.alt} fill sizes="100vw" className="photo-grade object-cover" />
                <span className="absolute left-4 top-4 font-mono text-[3rem] leading-none text-white drop-shadow">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-serif text-[2rem] font-bold">{it.title}</h3>
              <p className="mt-2 text-body-lg text-white/75">{it.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
