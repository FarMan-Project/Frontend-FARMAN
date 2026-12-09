"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shell/Brand";
import { LanguageToggle, ThemeToggle } from "@/components/shell/Toggles";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";

/** Split layout: form on the left, an editorial photograph on the right (desktop). */
export function AuthFrame({ children }: { children: ReactNode }) {
  const { m } = useT(auth);
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex min-h-dvh flex-col px-5 py-5 sm:px-10">
        <header className="flex items-center justify-between">
          <BrandMark />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <main id="main" className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[460px]">{children}</div>
        </main>
      </div>
      <aside className="relative hidden overflow-hidden lg:block">
        <Image src="/images/hen-portrait.webp" alt={m.aside.alt} fill priority sizes="45vw" className="photo-grade object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17130c]/80 via-[#17130c]/10 to-transparent" />
        <figure className="absolute inset-x-10 bottom-10 text-white">
          <blockquote className="font-serif text-[2rem] italic leading-snug">{m.aside.quote}</blockquote>
          <figcaption className="mt-4 font-mono text-label-sm uppercase tracking-[0.18em] text-white/70">{m.aside.caption}</figcaption>
        </figure>
      </aside>
    </div>
  );
}
