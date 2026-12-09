"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { Eyebrow, MaskLines, Reveal } from "@/components/landing/motion";

export function PageIntro({ eyebrow, title, lead, image, imageAlt, children }: { eyebrow: string; title: string; lead: string; image?: string; imageAlt?: string; children?: ReactNode }) {
  return (
    <section className="bg-surface pb-12 pt-[128px] md:pb-16 md:pt-[150px]">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Eyebrow>{eyebrow}</Eyebrow>
            <MaskLines immediate as="h1" className="mt-5 font-serif text-[clamp(2.6rem,6vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.03em] text-navy dark:text-on-surface" lines={[title]} />
          </div>
          <Reveal className="md:col-span-4" delay={0.2}>
            <p className="text-body-lg text-on-surface-variant md:text-[1.075rem] md:leading-7">{lead}</p>
            {children}
          </Reveal>
        </div>
        {image && (
          <Reveal className="relative mt-12 aspect-[21/8] overflow-hidden rounded-[28px]" delay={0.1}>
            <Image src={image} alt={imageAlt ?? ""} fill priority sizes="100vw" className="photo-grade object-cover" />
          </Reveal>
        )}
      </div>
    </section>
  );
}
