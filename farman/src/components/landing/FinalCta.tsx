"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { landing } from "@/lib/i18n/messages/site";
import { MaskLines, Magnetic, Reveal } from "./motion";

export function FinalCta() {
  const { m } = useT(landing);
  return (
    <section className="grain relative isolate overflow-hidden text-cream">
      <Image src="/images/field-sunset.webp" alt="" fill sizes="100vw" className="photo-grade object-cover" />
      <div className="absolute inset-0 z-[1] bg-[#1a2210]/60" />
      <div className="relative z-[2] mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
        <MaskLines className="max-w-5xl font-serif text-[clamp(2.8rem,7.4vw,6.8rem)] font-bold leading-[0.98] tracking-[-0.035em]" lines={[m.final.title]} />
        <Reveal className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between" delay={0.2}>
          <p className="max-w-md text-[1.075rem] leading-7 text-cream/85">{m.final.lead}</p>
          <div className="flex flex-wrap gap-3">
            <Magnetic>
              <Link href="/inscription" className="group inline-flex h-14 items-center gap-3 rounded-full bg-navy pl-7 pr-2 text-label-lg font-semibold text-white">
                {m.hero.create}
                <span className="flex size-10 items-center justify-center rounded-full bg-terracotta transition-transform duration-300 group-hover:rotate-[-45deg]">
                  <ArrowRight className="size-4" />
                </span>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/demo" className="inline-flex h-14 items-center rounded-full border border-cream/60 px-7 text-label-lg font-semibold hover:border-cream">
                {m.hero.demo}
              </Link>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
