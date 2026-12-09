"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/cn"
import { usePreferences } from "@/providers/PreferencesProvider"
import { useAuth } from "@/providers/AuthProvider"
import { Icon } from "@/components/ui/Icon"

/** Bascule FR / EN (maquettes : bouton mono « FR / EN »). */
export function LocaleToggle({ className }: { className?: string }) {
  const { locale, toggleLocale, t } = usePreferences()
  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t("common.language")}
      className={cn(
        "inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-btn border border-outline-variant bg-surface px-3 font-mono text-mono-sm text-on-surface hover:bg-surface-container",
        className,
      )}
    >
      <span className={locale === "fr" ? "font-bold text-primary" : "text-on-surface-variant"}>FR</span>
      <span className="px-1 text-on-surface-variant">/</span>
      <span className={locale === "en" ? "font-bold text-primary" : "text-on-surface-variant"}>EN</span>
    </button>
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme, t } = usePreferences()
  const label = theme === "dark" ? t("common.theme.light") : t("common.theme.dark")
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-outline-variant text-on-surface hover:bg-surface-container",
        className,
      )}
    >
      <Icon name={theme === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  )
}

/** Menu du compte : identité, rôle, changement de ferme, déconnexion. */
export function AccountMenu({ roleLabel, canSwitchFarm = true }: { roleLabel: string; canSwitchFarm?: boolean }) {
  const { session, logout } = useAuth()
  const { t } = usePreferences()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDoc)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDoc)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  if (!session) return null
  const { user } = session
  const initials = `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("common.profile")}
        className="inline-flex min-h-11 items-center gap-2 rounded-btn border border-outline-variant px-2 hover:bg-surface-container"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-tertiary-container font-label text-label-sm text-on-tertiary-container">
          {initials}
        </span>
        <Icon name="expand_more" size={18} className="text-on-surface-variant" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 animate-enter rounded-card border border-outline-variant bg-surface-container-lowest p-2 shadow-overlay"
        >
          <div className="border-b border-outline-variant px-3 pb-3 pt-2">
            <p className="font-label text-label-md text-on-surface">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-body-sm text-on-surface-variant">{roleLabel}</p>
            {user.email && <p className="mt-1 truncate font-mono text-mono-sm text-on-surface-variant">{user.email}</p>}
          </div>
          {canSwitchFarm && (
            <button
              role="menuitem"
              type="button"
              onClick={() => router.push("/choix-ferme")}
              className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-btn px-3 text-left text-body-md hover:bg-surface-container"
            >
              <Icon name="swap_horiz" size={20} />
              {t("auth.farm.title")}
            </button>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              logout()
              router.replace("/connexion")
            }}
            className="flex min-h-11 w-full items-center gap-3 rounded-btn px-3 text-left text-body-md text-error hover:bg-error-container/40"
          >
            <Icon name="logout" size={20} />
            {t("common.logout")}
          </button>
        </div>
      )}
    </div>
  )
}
