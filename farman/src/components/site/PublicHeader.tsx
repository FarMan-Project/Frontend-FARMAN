"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { site } from "@/lib/i18n/messages/site";
import { BrandMark } from "@/components/shell/Brand";
import { LanguageToggle, ThemeToggle } from "@/components/shell/Toggles";
import { Button } from "@/components/ui/Button";

export function PublicHeader() {
  const { m } = useT(site);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const links = [
    { href: "/", label: m.nav.home },
    { href: "/fonctionnalites", label: m.nav.features },
    { href: "/tarifs", label: m.nav.pricing },
    { href: "/demo", label: m.nav.demo },
    { href: "/contact", label: m.nav.contact },
    { href: "/aide", label: m.nav.help },
  ];

  return (
    <>
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "border-b border-outline-variant bg-surface/85 backdrop-blur-md" : "border-b border-transparent")}>
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center gap-6 px-5 md:px-10">
          <BrandMark />
          <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 lg:flex">
            {links.slice(1).map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={cn("relative rounded-full px-3.5 py-2 text-label-lg font-semibold transition-colors", pathname === l.href ? "text-on-surface" : "text-on-surface-variant hover:text-on-surface")}
              >
                {l.label}
                {pathname === l.href && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-terracotta" />}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <LanguageToggle className="hidden sm:inline-flex" />
            <ThemeToggle />
            <Link href="/connexion" className="hidden h-10 items-center rounded-full px-4 text-label-lg font-semibold text-on-surface transition-colors hover:bg-surface-high md:inline-flex">
              {m.nav.login}
            </Link>
            <span className="hidden md:inline-flex">
              <Button href="/inscription" size="sm" className="rounded-full px-4">
                {m.nav.create}
              </Button>
            </span>
            <button type="button" aria-label={m.nav.menu} aria-expanded={open} onClick={() => setOpen(true)} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-surface-high lg:hidden">
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 100% 0%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at 100% 0%)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: reduce ? 0.15 : 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[60] flex flex-col bg-navy text-white"
            role="dialog"
            aria-modal="true"
            aria-label={m.nav.menu}
          >
            <div className="flex h-[72px] items-center justify-between px-5">
              <BrandMark tone="light" />
              <button type="button" aria-label={m.nav.close} onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center gap-1 px-6">
              {links.map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, y: reduce ? 0 : 32 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.18 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="group flex items-baseline gap-4 border-b border-white/10 py-3 font-serif text-[2.4rem] leading-tight">
                    <span className="font-mono text-label-sm text-white/40">0{i + 1}</span>
                    {l.label}
                    <ArrowUpRight className="ml-auto size-6 text-terracotta opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="flex flex-col gap-3 px-6 pb-10">
              <Link href="/connexion" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-full border border-white/30 font-semibold">
                {m.nav.login}
              </Link>
              <Link href="/inscription" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-full bg-terracotta font-semibold">
                {m.nav.create}
              </Link>
              <LanguageToggle className="mx-auto mt-2 border-white/25 [&_button]:text-white" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
