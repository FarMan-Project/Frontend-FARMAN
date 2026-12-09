"use client"

import Link from "next/link"
import { useT } from "@/providers/PreferencesProvider"
import { LogoHorizontal } from "@/components/brand/Logo"
import { LocaleToggle } from "./HeaderControls"

/** Cadre des écrans d'authentification (maquettes auth_01 à auth_06). */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  const t = useT()
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="FarMan">
            <LogoHorizontal priority />
          </Link>
          <LocaleToggle />
        </div>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md animate-enter">{children}</div>
      </main>
      <footer className="border-t border-outline-variant bg-surface-container-lowest py-4 text-center text-body-sm text-on-surface-variant">
        FarMan · ENSPY Yaoundé · {t("app.tagline")}
      </footer>
    </div>
  )
}
