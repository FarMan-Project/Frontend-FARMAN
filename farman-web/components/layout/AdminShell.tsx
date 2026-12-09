"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/cn"
import { ADMIN_BASE, adminNav, hrefOf } from "@/lib/navigation"
import { useT } from "@/providers/PreferencesProvider"
import { LogoEmblem } from "@/components/brand/Logo"
import { StatusPill } from "@/components/ui/StatusPill"
import { AccountMenu, LocaleToggle, ThemeToggle } from "./HeaderControls"

/**
 * Shell super-administrateur (maquette adm_01) : barre supérieure et
 * navigation horizontale. Rappel permanent : métadonnées uniquement (SA-01).
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useT()
  const pathname = usePathname()

  const isActive = (slug: string) => {
    const href = hrefOf(ADMIN_BASE, slug)
    return slug === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-b border-surface-container-high px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href={ADMIN_BASE}>
              <LogoEmblem className="h-12" />
            </Link>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-primary">FarMan · {t("role.superadmin")}</span>
              <StatusPill tone="info" icon="shield_lock" className="self-start">
                {t("nav.metadataOnly")}
              </StatusPill>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LocaleToggle className="hidden sm:inline-flex" />
            <ThemeToggle className="hidden sm:inline-flex" />
            <AccountMenu roleLabel={t("role.superadmin")} canSwitchFarm={false} />
          </div>
        </div>
        <nav aria-label={t("common.menu")} className="mx-auto flex max-w-[1200px] gap-6 overflow-x-auto px-4 sm:px-6">
          {adminNav.map((item) => {
            const active = isActive(item.slug)
            return (
              <Link
                key={item.slug}
                href={hrefOf(ADMIN_BASE, item.slug)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap border-b-2 py-4 font-label text-label-md",
                  active ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-primary",
                )}
              >
                {t(item.label)}
              </Link>
            )
          })}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6">{children}</main>
    </div>
  )
}
