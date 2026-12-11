"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shell/Brand";
import { LanguageToggle } from "@/components/shell/Toggles";

export function SystemScreen({ code, title, body, children }: { code?: string; title: string; body: string; children?: ReactNode }) {
  return (
    <div className="grain flex min-h-dvh flex-col bg-surface">
      <header className="relative z-[2] flex items-center justify-between px-5 py-5 sm:px-10">
        <BrandMark />
        <LanguageToggle />
      </header>
      <main id="main" className="relative z-[2] mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-5 pb-16 sm:px-10 md:grid-cols-2">
        <div>
          {code && <p className="font-mono text-[6rem] leading-none text-terracotta">{code}</p>}
          <h1 className="mt-4 font-serif text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[1.05] tracking-tight">{title}</h1>
          <p className="mt-4 max-w-md text-body-lg text-on-surface-variant">{body}</p>
          <div className="mt-8 flex flex-wrap gap-3">{children}</div>
        </div>
        <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[28px] md:block">
          <Image src="/images/hen-walking.webp" alt="" fill sizes="45vw" className="photo-grade object-cover" />
        </div>
      </main>
    </div>
  );
}
