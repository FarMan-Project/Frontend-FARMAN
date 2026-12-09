"use client"

import Image from "next/image"
import Link from "next/link"
import { Fragment, useEffect, useState } from "react"
import { cn } from "@/lib/cn"
import { landingCopy } from "@/lib/i18n/landing"
import { usePreferences } from "@/providers/PreferencesProvider"
import { LogoMonogram } from "@/components/brand/Logo"
import { LocaleToggle } from "@/components/layout/HeaderControls"
import { ButtonLink } from "@/components/ui/Button"
import { Icon } from "@/components/ui/Icon"
import { Reveal } from "./Reveal"

function useCopy() {
  const { locale } = usePreferences()
  return landingCopy[locale]
}

/** Pastille de section (« badge » des sections de Production Core). */
function SectionBadge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "terracotta" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-mono-sm font-semibold uppercase tracking-widest",
        tone === "terracotta"
          ? "border-tertiary/30 bg-tertiary-container text-on-tertiary-container"
          : "border-outline-variant bg-surface-container-low text-on-surface-variant",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", tone === "terracotta" ? "bg-tertiary" : "bg-outline")} />
      {children}
    </span>
  )
}

function SectionTitle({ badge, title, desc, center = true }: { badge?: string; title: string; desc?: string; center?: boolean }) {
  return (
    <Reveal className={cn("mb-14 flex flex-col gap-5", center && "items-center text-center")}>
      {badge && <SectionBadge tone="terracotta">{badge}</SectionBadge>}
      <h2 className="max-w-3xl font-display text-[34px] font-bold leading-[1.1] tracking-tight text-balance text-primary md:text-[48px]">{title}</h2>
      {desc && <p className={cn("max-w-2xl text-body-lg text-on-surface-variant", center && "mx-auto")}>{desc}</p>}
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* 1 · Bandeau de chiffres (remplace le défilement en boucle)           */
/* ------------------------------------------------------------------ */

export function FactsStrip() {
  const copy = useCopy()
  return (
    <section aria-label="FarMan en chiffres" className="border-b border-outline-variant bg-surface-container-lowest">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {copy.facts.map((f, i) => (
          <Reveal
            key={f.label}
            delay={i * 30}
            className="flex flex-col gap-1 border-outline-variant px-5 py-8 odd:border-r sm:border-r lg:last:border-r-0 [&:nth-child(3n)]:sm:border-r-0 lg:[&:nth-child(3n)]:border-r"
          >
            <span className="font-display text-[30px] font-bold leading-none text-primary">{f.value}</span>
            <span className="font-mono text-mono-sm uppercase tracking-wider text-on-surface-variant">{f.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 2 · Aperçu du produit (SmartShowcase)                                */
/* ------------------------------------------------------------------ */

const LAYING_CURVE = [0, 4, 31, 68, 84, 90, 92, 91, 90, 88]

export function ProductPreview() {
  const copy = useCopy().preview
  const [active, setActive] = useState(0)
  const kpi = copy.kpis[active]

  return (
    <section id="apercu" className="scroll-mt-20 border-b border-outline-variant bg-surface px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionTitle badge={copy.badge} title={copy.title} desc={copy.desc} />

        <div className="flex flex-col items-center gap-12 lg:flex-row lg:items-start">
          {/* Maquette de tableau de bord, interactive au toucher */}
          <Reveal className="w-full max-w-2xl flex-1">
            <div className="overflow-hidden rounded-sheet border border-outline-variant bg-surface-container-lowest shadow-overlay">
              <div className="flex h-11 items-center gap-3 border-b border-outline-variant bg-surface-container px-4">
                <span className="flex gap-1.5" aria-hidden>
                  <span className="h-3 w-3 rounded-full bg-terracotta/70" />
                  <span className="h-3 w-3 rounded-full bg-sand" />
                  <span className="h-3 w-3 rounded-full bg-sage" />
                </span>
                <span className="truncate font-mono text-mono-sm text-on-surface-variant">{copy.window}</span>
              </div>
              <div className="flex flex-col gap-5 p-4 sm:p-6">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="tablist" aria-label={copy.badge}>
                  {copy.kpis.map((k, i) => (
                    <button
                      key={k.label}
                      type="button"
                      role="tab"
                      aria-selected={i === active}
                      onClick={() => setActive(i)}
                      className={cn(
                        "flex flex-col items-start gap-1 rounded-card border p-3 text-left transition-colors duration-100",
                        i === active ? "border-primary bg-primary-container/50" : "border-outline-variant hover:border-outline",
                      )}
                    >
                      <span className="font-label text-label-sm text-on-surface-variant">{k.label}</span>
                      <span className={cn("font-mono text-[18px] font-bold tabular-nums", i === 2 ? "text-success" : "text-primary")}>{k.value}</span>
                    </button>
                  ))}
                </div>
                <p key={active} className="animate-fade rounded-btn bg-surface-container-low px-3 py-2 font-mono text-mono-sm text-on-surface-variant" role="tabpanel">
                  <Icon name="calculate" size={16} className="mr-1 align-[-3px] text-tertiary" />
                  {kpi.basis}
                </p>

                <div className="rounded-card border border-outline-variant p-4">
                  <p className="mb-3 font-label text-label-sm text-on-surface-variant">{copy.chartTitle}</p>
                  <div className="flex h-28 items-end gap-2" aria-hidden>
                    {LAYING_CURVE.map((h, i) => (
                      <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                        <div className={cn("w-full rounded-t-sm", i === 7 ? "bg-primary" : "bg-sage/70")} style={{ height: `${Math.max(h, 2)}%` }} />
                        <span className="font-mono text-[10px] text-on-surface-variant">S{String(i * 2 + 1).padStart(2, "0")}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-label text-label-sm text-on-surface-variant">{copy.lifecycle}</p>
                  <ol className="flex items-center gap-1.5">
                    {copy.steps.map((s, i) => (
                      <li
                        key={s}
                        className={cn(
                          "flex h-11 flex-1 items-center justify-center gap-1 rounded-btn border px-1 text-center font-mono text-[10px] font-semibold sm:text-mono-sm",
                          i < 2 && "border-outline-variant bg-surface-container text-on-surface-variant",
                          i === 2 && "border-success/40 bg-success-container text-on-success-container",
                          i > 2 && "border-dashed border-outline-variant text-on-surface-variant/60",
                        )}
                      >
                        {i < 2 && <Icon name="check" size={16} />}
                        {i === 2 && <Icon name="egg" size={16} filled />}
                        <span className="truncate">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="flex w-full max-w-md flex-col gap-4">
            {copy.points.map((p, i) => (
              <Reveal
                key={p.title}
                delay={60 + i * 40}
                className="group flex gap-5 rounded-card border border-outline-variant bg-surface-container-lowest p-5 transition-colors duration-100 hover:border-tertiary/40"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-card border border-tertiary/30 bg-tertiary-container text-on-tertiary-container">
                  <Icon name={p.icon} size={24} />
                </span>
                <div>
                  <h3 className="mb-1 font-headline text-title-md text-primary">{p.title}</h3>
                  <p className="text-body-md text-on-surface-variant">{p.desc}</p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={200}>
              <ButtonLink href="/connexion" variant="primary" size="lg" iconRight="arrow_forward" className="mt-2">
                {copy.cta}
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 3 · Grille de fonctionnalités                                        */
/* ------------------------------------------------------------------ */

const TONES: Record<string, string> = {
  terracotta: "bg-tertiary-container text-on-tertiary-container border-tertiary/30",
  navy: "bg-primary-container text-on-primary-container border-primary/20",
  sage: "bg-secondary-container text-on-secondary-container border-secondary/30",
  sand: "bg-sand/40 text-on-surface border-sand",
  success: "bg-success-container/70 text-on-success-container border-success/30",
  warning: "bg-warning-container text-on-warning-container border-warning/30",
}

export function FeatureGrid() {
  const copy = useCopy().features
  return (
    <section id="fonctionnalites" className="scroll-mt-20 bg-surface-container-low px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionTitle title={copy.title} desc={copy.desc} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {copy.items.map((f, i) => (
            <Reveal
              key={f.title}
              delay={(i % 3) * 50}
              className="group flex flex-col gap-4 rounded-card border border-outline-variant bg-surface-container-lowest p-6 transition-colors duration-100 hover:border-outline"
            >
              <span className={cn("grid h-12 w-12 place-items-center rounded-card border", TONES[f.tone])}>
                <Icon name={f.icon} size={24} />
              </span>
              <h3 className="font-headline text-headline-sm text-primary">{f.title}</h3>
              <p className="text-body-md text-on-surface-variant">{f.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 4 · Bandeau typographique fixe : la boucle P0 des workflows          */
/* ------------------------------------------------------------------ */

export function LoopBanner() {
  const copy = useCopy()
  return (
    <div aria-hidden className="overflow-hidden border-y border-outline-variant bg-surface py-8">
      <p className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 font-display text-[36px] font-bold leading-none tracking-tight text-primary/10 md:text-[60px]">
        {copy.loop.map((w, i) => (
          <Fragment key={w}>
            {i > 0 && <span className="text-terracotta/30">·</span>}
            <span>{w}</span>
          </Fragment>
        ))}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 5 · Deux espaces (ProductShowcase)                                   */
/* ------------------------------------------------------------------ */

const MOTIF_SIZE: Record<string, { w: number; h: number }> = {
  panier: { w: 107, h: 114 },
  poulailler: { w: 144, h: 121 },
  poules: { w: 165, h: 110 },
  tracteur: { w: 135, h: 91 },
}

export function RoleShowcase() {
  const copy = useCopy().roles
  return (
    <section id="roles" className="scroll-mt-20 bg-surface px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionTitle badge={copy.badge} title={copy.title} desc={copy.desc} />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {copy.items.map((r, i) => {
            const size = MOTIF_SIZE[r.motif]
            return (
              <Reveal key={r.title} delay={i * 50} className="group flex flex-col overflow-hidden rounded-card border border-outline-variant bg-surface-container-lowest transition-colors duration-100 hover:border-outline">
                <div className={cn("grid h-40 place-items-center border-b border-outline-variant", i % 2 === 0 ? "bg-navy" : "bg-cream")}>
                  <Image
                    src={`/brand/motifs/${r.motif}-${i % 2 === 0 ? "light" : "dark"}.png`}
                    alt=""
                    width={size.w}
                    height={size.h}
                    className="h-24 w-auto transition-transform duration-180 ease-enter group-hover:-translate-y-1"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-tertiary">{r.cat}</span>
                  <h3 className="font-headline text-headline-sm text-primary">{r.title}</h3>
                  <p className="flex-1 text-body-md text-on-surface-variant">{r.desc}</p>
                  <Link href="/connexion" className="mt-2 inline-flex min-h-11 items-center gap-1 font-label text-label-md text-primary hover:underline">
                    {copy.open} <Icon name="arrow_forward" size={18} />
                  </Link>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 6 · Galerie d'écrans réels                                           */
/* ------------------------------------------------------------------ */

export function ScreenGallery() {
  const copy = useCopy().gallery
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    if (selected === null) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [selected])

  return (
    <section id="ecrans" className="scroll-mt-20 border-t border-outline-variant bg-surface-container-low px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <SectionTitle badge={copy.badge} title={copy.title} desc={copy.desc} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {copy.items.map((s, i) => (
            <Reveal key={s.src} delay={(i % 3) * 50}>
              <button
                type="button"
                onClick={() => setSelected(i)}
                className="group block w-full overflow-hidden rounded-card border border-outline-variant bg-surface-container-lowest text-left transition-colors duration-100 hover:border-primary"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-surface-container">
                  <Image src={s.src} alt={s.alt} fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover object-top transition-transform duration-180 ease-enter group-hover:scale-[1.02]" />
                </span>
                <span className="flex items-center justify-between gap-2 border-t border-outline-variant px-3 py-2.5">
                  <span className="truncate text-body-sm text-on-surface">{s.alt}</span>
                  <Icon name="zoom_in" size={18} className="text-on-surface-variant" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {selected !== null && (
        <div role="dialog" aria-modal="true" aria-label={copy.items[selected].alt} className="fixed inset-0 z-[60] flex animate-fade items-center justify-center bg-inverse-surface/85 p-4" onClick={() => setSelected(null)}>
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label={copy.close}
            className="absolute right-4 top-4 grid min-h-12 min-w-12 place-items-center rounded-full border border-white/30 text-inverse-on-surface hover:bg-white/10"
          >
            <Icon name="close" />
          </button>
          <figure className="flex max-h-full max-w-5xl animate-enter flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
            <Image
              src={copy.items[selected].src}
              alt={copy.items[selected].alt}
              width={1440}
              height={900}
              className="max-h-[80dvh] w-auto rounded-card border border-white/20 object-contain"
            />
            <figcaption className="text-body-md text-inverse-on-surface">{copy.items[selected].alt}</figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 7 · Appel à l'action et pied de page                                 */
/* ------------------------------------------------------------------ */

export function FinalCta() {
  const copy = useCopy().cta
  return (
    <section className="relative overflow-hidden bg-navy px-4 py-24 text-cream sm:px-6 md:py-36">
      <div aria-hidden className="pointer-events-none absolute -bottom-6 left-1/2 flex -translate-x-1/2 gap-14 opacity-[0.10]">
        {["poules", "poulailler", "tracteur", "panier"].map((m) => (
          <Image key={m} src={`/brand/motifs/${m}-light.png`} alt="" width={MOTIF_SIZE[m].w} height={MOTIF_SIZE[m].h} className="h-28 w-auto" />
        ))}
      </div>
      <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-mono text-mono-sm font-semibold uppercase tracking-widest">
          <Icon name="agriculture" size={16} className="text-sand" />
          {copy.badge}
        </span>
        <h2 className="font-display text-[38px] font-bold leading-[1.05] tracking-tight text-balance md:text-[64px]">{copy.title}</h2>
        <p className="max-w-xl text-body-lg text-sidebar-muted">{copy.desc}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/inscription" size="lg" iconRight="arrow_forward" className="bg-cream text-navy hover:bg-sand">
            {copy.primary}
          </ButtonLink>
          <ButtonLink href="/connexion" size="lg" variant="ghost" className="border border-white/30 text-cream hover:bg-white/10 hover:text-cream">
            {copy.secondary}
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  )
}

export function LandingFooter() {
  const copy = useCopy()
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-3">
          <LogoMonogram className="h-10 w-10" />
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-primary">FarMan</span>
            <span className="text-body-sm text-on-surface-variant">{copy.footer.tagline}</span>
          </div>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {copy.footer.links.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center text-body-md text-on-surface-variant hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3 font-mono text-mono-sm text-on-surface-variant">
          <span>{copy.footer.version}</span>
          <span className="h-4 w-px bg-outline-variant" />
          <span>XAF</span>
          <LocaleToggle />
        </div>
      </div>
    </footer>
  )
}
