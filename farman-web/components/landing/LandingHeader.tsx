"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/cn"
import { landingCopy } from "@/lib/i18n/landing"
import { usePreferences } from "@/providers/PreferencesProvider"
import { LogoHorizontal } from "@/components/brand/Logo"
import { LocaleToggle, ThemeToggle } from "@/components/layout/HeaderControls"
import { ButtonLink } from "@/components/ui/Button"
import { Icon } from "@/components/ui/Icon"

type MenuItem = { icon: string; label: string; desc: string; href: string }

/**
 * En-tête public. Organisation reprise de Production Core : barre fixe,
 * navigation centrée avec menus déroulants « Solutions » et « Ressources »,
 * contrôles à droite, tiroir sur mobile. Style Stitch : bordure 1 px, pas d'ombre.
 */
export function LandingHeader() {
  const { locale, t } = usePreferences()
  const copy = landingCopy[locale].nav
  const [open, setOpen] = useState<"solutions" | "resources" | null>(null)
  const [mobile, setMobile] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => navRef.current && !navRef.current.contains(e.target as Node) && setOpen(null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null)
        setMobile(false)
      }
    }
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onKey)
    }
  }, [])

  const link =
    "inline-flex min-h-11 items-center gap-1 rounded-btn px-3 font-label text-label-md text-on-surface-variant transition-colors duration-100 hover:bg-surface-container hover:text-primary"

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="FarMan" className="shrink-0">
          <LogoHorizontal priority className="h-11 sm:h-12" />
        </Link>

        <nav ref={navRef} aria-label="Navigation principale" className="hidden items-center lg:flex">
          <a href="#apercu" className={link}>
            {copy.why}
          </a>
          <Dropdown
            label={copy.solutions}
            items={copy.solutionItems}
            open={open === "solutions"}
            onToggle={() => setOpen(open === "solutions" ? null : "solutions")}
            onPick={() => setOpen(null)}
            className={link}
          />
          <a href="#fonctionnalites" className={link}>
            {copy.features}
          </a>
          <a href="#ecrans" className={link}>
            {copy.screens}
          </a>
          <Dropdown
            label={copy.resources}
            items={copy.resourceItems}
            open={open === "resources"}
            onToggle={() => setOpen(open === "resources" ? null : "resources")}
            onPick={() => setOpen(null)}
            className={link}
          />
        </nav>

        <div className="flex items-center gap-2">
          <LocaleToggle className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <ButtonLink href="/connexion" icon="login" className="hidden sm:inline-flex">
            {copy.login}
          </ButtonLink>
          <button
            type="button"
            onClick={() => setMobile((m) => !m)}
            aria-expanded={mobile}
            aria-label={mobile ? t("common.closeMenu") : t("common.menu")}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-outline-variant lg:hidden"
          >
            <Icon name={mobile ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {mobile && (
        <div className="max-h-[calc(100dvh-5rem)] animate-enter overflow-y-auto border-t border-outline-variant bg-surface-container-lowest lg:hidden">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-4 sm:px-6">
            {[
              { href: "#apercu", label: copy.why },
              { href: "#fonctionnalites", label: copy.features },
              { href: "#ecrans", label: copy.screens },
            ].map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMobile(false)} className="flex min-h-12 items-center rounded-btn px-3 font-label text-label-lg hover:bg-surface-container">
                {l.label}
              </a>
            ))}
            <p className="mt-3 px-3 font-label text-label-sm uppercase tracking-wider text-on-surface-variant">{copy.solutions}</p>
            {copy.solutionItems.map((i) => (
              <MenuRow key={i.label} item={i} onPick={() => setMobile(false)} />
            ))}
            <p className="mt-3 px-3 font-label text-label-sm uppercase tracking-wider text-on-surface-variant">{copy.resources}</p>
            {copy.resourceItems.map((i) => (
              <MenuRow key={i.label} item={i} onPick={() => setMobile(false)} />
            ))}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-outline-variant pt-4">
              <LocaleToggle />
              <ThemeToggle />
              <ButtonLink href="/connexion" icon="login" className="flex-1">
                {copy.login}
              </ButtonLink>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

function Dropdown({
  label,
  items,
  open,
  onToggle,
  onPick,
  className,
}: {
  label: string
  items: MenuItem[]
  open: boolean
  onToggle: () => void
  onPick: () => void
  className: string
}) {
  return (
    <div className="relative">
      <button type="button" onClick={onToggle} aria-expanded={open} className={cn(className, open && "bg-surface-container text-primary")}>
        {label}
        <Icon name="expand_more" size={18} className={cn("transition-transform duration-100", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 w-80 animate-enter rounded-card border border-outline-variant bg-surface-container-lowest p-2 shadow-overlay">
          {items.map((i) => (
            <MenuRow key={i.label} item={i} onPick={onPick} />
          ))}
        </div>
      )}
    </div>
  )
}

function MenuRow({ item, onPick }: { item: MenuItem; onPick: () => void }) {
  const inner = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-btn border border-outline-variant bg-surface-container-low text-tertiary transition-colors duration-100 group-hover:border-tertiary/40 group-hover:bg-tertiary-container">
        <Icon name={item.icon} />
      </span>
      <span className="flex flex-col">
        <span className="font-label text-label-md text-on-surface">{item.label}</span>
        <span className="text-body-sm text-on-surface-variant">{item.desc}</span>
      </span>
    </>
  )
  const cls = "group flex min-h-12 items-center gap-3 rounded-btn px-3 py-2 transition-colors duration-100 hover:bg-surface-container-low"
  return item.href.startsWith("#") ? (
    <a href={item.href} onClick={onPick} className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={item.href} onClick={onPick} className={cls}>
      {inner}
    </Link>
  )
}
