"use client"

import Image from "next/image"
import { useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/cn"
import { landingCopy } from "@/lib/i18n/landing"
import { usePreferences } from "@/providers/PreferencesProvider"
import { ButtonLink } from "@/components/ui/Button"
import { Icon } from "@/components/ui/Icon"
import { BrandMedallion, LedgerCard, PhoneJournal } from "./Mockups"

const VISUALS = [BrandMedallion, PhoneJournal, LedgerCard]

const MOTIFS = [
  { src: "/brand/motifs/poules-light.png", w: 165, h: 110 },
  { src: "/brand/motifs/poulailler-light.png", w: 144, h: 121 },
  { src: "/brand/motifs/tracteur-light.png", w: 135, h: 91 },
  { src: "/brand/motifs/panier-light.png", w: 107, h: 114 },
]

/**
 * Hero plein écran en carrousel (rythme de Production Core). Adaptations
 * Stitch (R10) : pas de défilement automatique ni de boucle, l'utilisateur
 * navigue (flèches, points, clavier) ; fondu de 180 ms entre diapositives.
 */
export function HeroCarousel() {
  const { locale } = usePreferences()
  const copy = landingCopy[locale].hero
  const [current, setCurrent] = useState(0)
  const count = copy.slides.length
  const go = (i: number) => setCurrent((i + count) % count)
  const slide = copy.slides[current]
  const Visual = VISUALS[current]

  function onKey(e: KeyboardEvent) {
    if (e.key === "ArrowRight") go(current + 1)
    if (e.key === "ArrowLeft") go(current - 1)
  }

  return (
    <section
      aria-roledescription="carrousel"
      onKeyDown={onKey}
      className="relative flex min-h-dvh w-full items-center overflow-hidden bg-navy pb-24 pt-28 text-cream"
    >
      {/* Frise d'illustrations de marque, discrète, en bas */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center gap-10 opacity-[0.12] sm:gap-16">
        {[...MOTIFS, ...MOTIFS].map((m, i) => (
          <Image key={i} src={m.src} alt="" width={m.w} height={m.h} className="h-24 w-auto sm:h-32" />
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <div key={`text-${current}`} className="flex animate-enter flex-col items-start lg:col-span-7" aria-live="polite">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-label text-label-sm">
            <Icon name="agriculture" size={16} className="text-sand" />
            {slide.tag}
          </span>
          <h1 className="font-display text-[40px] font-bold leading-[1.05] tracking-tight text-balance sm:text-[56px] lg:text-[64px]">
            {slide.title} <span className="text-terracotta brightness-125">{slide.highlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-body-lg text-sidebar-muted">{slide.desc}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink
              href="/inscription"
              size="lg"
              iconRight="arrow_forward"
              className="bg-cream text-navy hover:bg-sand"
            >
              {copy.primary}
            </ButtonLink>
            <ButtonLink href="/connexion" size="lg" variant="ghost" className="border border-white/30 text-cream hover:bg-white/10 hover:text-cream">
              {copy.secondary}
            </ButtonLink>
          </div>
        </div>

        <div key={`visual-${current}`} className="flex animate-fade justify-center lg:col-span-5 lg:justify-end">
          <Visual />
        </div>
      </div>

      {/* Navigation du carrousel */}
      <div className="absolute inset-x-0 bottom-8 mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          {copy.slides.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={copy.goTo.replace("{n}", String(i + 1))}
              aria-current={i === current}
              className="grid min-h-11 min-w-11 place-items-center"
            >
              <span className={cn("block h-2 rounded-full transition-all duration-180", i === current ? "w-10 bg-cream" : "w-2 bg-cream/40 hover:bg-cream/70")} />
            </button>
          ))}
          <span className="ml-2 font-mono text-mono-sm text-sidebar-muted">
            {String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => go(current - 1)}
            aria-label={copy.prev}
            className="grid min-h-12 min-w-12 place-items-center rounded-full border border-white/25 text-cream transition-colors duration-100 hover:bg-white/10"
          >
            <Icon name="chevron_left" />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            aria-label={copy.next}
            className="grid min-h-12 min-w-12 place-items-center rounded-full border border-white/25 text-cream transition-colors duration-100 hover:bg-white/10"
          >
            <Icon name="chevron_right" />
          </button>
        </div>
      </div>
    </section>
  )
}
