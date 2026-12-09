"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/lib/cn"
import { hrefOf, OWNER_BASE, ownerNav } from "@/lib/navigation"
import { useSession } from "@/providers/AuthProvider"
import { useT } from "@/providers/PreferencesProvider"
import { LogoEmblem } from "@/components/brand/Logo"
import { Icon } from "@/components/ui/Icon"
import { SyncBadge } from "@/components/ui/SyncBadge"
import { AccountMenu, LocaleToggle, ThemeToggle } from "./HeaderControls"

/**
 * Shell propriétaire (bureau d'abord). Organisation reprise de Bolt :
 * barre latérale sombre groupée par thème, bloc « Ferme active », en-tête
 * collant. Style Stitch : marine, crème, bordures 1 px, aucune ombre.
 */
export function OwnerShell({ children }: { children: React.ReactNode }) {
  const t = useT()
  const pathname = usePathname()
  const { farm, user, farms } = useSession()
  const [open, setOpen] = useState(false)

  // Ferme le tiroir mobile à chaque navigation.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname])

  const isActive = (slug: string) => {
    const href = hrefOf(OWNER_BASE, slug)
    return slug === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="min-h-dvh bg-surface">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-sidebar text-inverse-on-surface transition-transform duration-180 ease-enter lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label={t("common.menu")}
      >
        <div className="flex items-center justify-between gap-2 px-5 pb-2 pt-5">
          <Link href={OWNER_BASE} className="flex items-center gap-3 rounded-btn bg-cream px-2 py-1">
            <LogoEmblem className="h-9" />
            <span className="font-headline text-headline-sm text-navy">FarMan</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn text-sidebar-muted hover:bg-white/10 lg:hidden"
            aria-label={t("common.closeMenu")}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="mx-5 mt-4 rounded-card border border-white/15 bg-white/5 p-3">
          <p className="font-label text-label-sm uppercase tracking-wider text-sidebar-muted">{t("nav.activeFarm")}</p>
          {farms.length > 1 ? (
            <Link href="/choix-ferme" className="mt-1 flex min-h-11 items-center justify-between gap-2">
              <FarmLabel name={farm?.name} currency={farm?.currency} />
              <Icon name="unfold_more" size={18} className="text-sidebar-muted" />
            </Link>
          ) : (
            <div className="mt-1 flex min-h-11 items-center">
              <FarmLabel name={farm?.name} currency={farm?.currency} />
            </div>
          )}
        </div>

        <nav className="mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-6">
          {ownerNav.map((group) => (
            <div key={group.label}>
              <p className="mb-1 px-3 font-label text-label-sm uppercase tracking-wider text-sidebar-muted">{t(group.label)}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.slug)
                  return (
                    <li key={item.slug}>
                      <Link
                        href={hrefOf(OWNER_BASE, item.slug)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center gap-3 rounded-btn px-3 text-body-md transition-colors duration-100",
                          active
                            ? "bg-cream font-semibold text-navy"
                            : "text-inverse-on-surface/80 hover:bg-white/10 hover:text-inverse-on-surface",
                        )}
                      >
                        <Icon name={item.icon} size={20} filled={active} />
                        <span className="flex-1">{t(item.label)}</span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-body-sm text-sidebar-muted">
          {user.firstName} {user.lastName} · {t("role.owner")}
        </div>
      </aside>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 animate-fade bg-inverse-surface/50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label={t("common.closeMenu")}
        />
      )}

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20 border-b border-outline-variant bg-surface-container-lowest">
          <div className="mx-auto flex min-h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-outline-variant lg:hidden"
                aria-label={t("common.menu")}
              >
                <Icon name="menu" />
              </button>
              <span className="truncate font-headline text-headline-sm text-primary lg:hidden">{farm?.name}</span>
              <span className="hidden lg:inline-flex">
                <SyncBadge href={hrefOf(OWNER_BASE, "synchronisation")} />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={hrefOf(OWNER_BASE, "alertes")}
                aria-label={t("common.notifications")}
                title={t("common.notifications")}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-outline-variant text-on-surface hover:bg-surface-container"
              >
                <Icon name="notifications" />
              </Link>
              <LocaleToggle className="hidden sm:inline-flex" />
              <ThemeToggle className="hidden sm:inline-flex" />
              <AccountMenu roleLabel={t("role.owner")} canSwitchFarm={farms.length > 1} />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  )
}

function FarmLabel({ name, currency }: { name?: string; currency?: string }) {
  return (
    <span className="min-w-0">
      <span className="block truncate font-headline text-title-md text-inverse-on-surface">{name}</span>
      <span className="block font-mono text-mono-sm text-sidebar-muted">{currency === "XAF" ? "FCFA (XAF)" : currency}</span>
    </span>
  )
}
