"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/cn"
import { hrefOf, SUPERVISOR_BASE, supervisorNav } from "@/lib/navigation"
import { useSession } from "@/providers/AuthProvider"
import { useT } from "@/providers/PreferencesProvider"
import { LogoEmblem } from "@/components/brand/Logo"
import { Icon } from "@/components/ui/Icon"
import { SyncBadge } from "@/components/ui/SyncBadge"
import { AccountMenu } from "./HeaderControls"

/**
 * Shell superviseur (téléphone/tablette d'abord, maquette sup_01) :
 * en-tête compact grange + ferme + badge de synchronisation, barre
 * d'onglets fixe en bas avec cibles de 48 px utilisables avec des gants.
 */
export function SupervisorShell({ children }: { children: React.ReactNode }) {
  const t = useT()
  const pathname = usePathname()
  const { farm, user, farms } = useSession()

  const isActive = (slug: string) => {
    const href = hrefOf(SUPERVISOR_BASE, slug)
    return slug === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="sticky top-0 z-20 border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2">
          <Link href={SUPERVISOR_BASE} className="flex min-w-0 items-center gap-2">
            <LogoEmblem className="h-10" />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-headline text-title-md text-primary">{farm?.name}</span>
              <span className="truncate font-label text-label-sm text-on-surface-variant">
                {t("role.supervisor")} · {user.firstName} {user.lastName[0]}.
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <SyncBadge href={hrefOf(SUPERVISOR_BASE, "moi")} />
            <AccountMenu roleLabel={t("role.supervisor")} canSwitchFarm={farms.length > 1} />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4">{children}</main>

      <nav
        aria-label={t("common.menu")}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-outline-variant bg-surface-container-lowest pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {supervisorNav.map((item) => {
            const active = isActive(item.slug)
            return (
              <li key={item.slug}>
                <Link
                  href={hrefOf(SUPERVISOR_BASE, item.slug)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 font-label text-label-sm",
                    active ? "text-primary" : "text-on-surface-variant",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-7 w-14 items-center justify-center rounded-full",
                      active && "bg-secondary-container text-on-secondary-container",
                    )}
                  >
                    <Icon name={item.icon} size={22} filled={active} />
                  </span>
                  {t(item.label)}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
