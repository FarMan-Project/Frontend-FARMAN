"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import type { Locale } from "@/lib/domain/types"
import { fr, type DictionaryKey } from "@/lib/i18n/fr"
import { en } from "@/lib/i18n/en"

type Theme = "light" | "dark"

interface PreferencesValue {
  locale: Locale
  setLocale: (l: Locale) => void
  toggleLocale: () => void
  theme: Theme
  toggleTheme: () => void
  /** Traduction avec interpolation `{name}`. */
  t: (key: DictionaryKey, vars?: Record<string, string | number>) => string
}

const PreferencesContext = createContext<PreferencesValue | null>(null)

const dictionaries = { fr, en } as const
const LOCALE_KEY = "farman.locale"
const THEME_KEY = "farman.theme"

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* stockage indisponible : préférence non mémorisée */
  }
}

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  // Valeurs par défaut identiques côté serveur et client pour éviter tout écart d'hydratation.
  const [locale, setLocaleState] = useState<Locale>("fr")
  const [theme, setTheme] = useState<Theme>("light")

  useEffect(() => {
    const l = read(LOCALE_KEY)
    const th = read(THEME_KEY)
    // Synchronisation ponctuelle avec le stockage local après hydratation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (l === "fr" || l === "en") setLocaleState(l)
    if (th === "light" || th === "dark") setTheme(th)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    write(LOCALE_KEY, l)
  }, [])

  const toggleLocale = useCallback(() => setLocale(locale === "fr" ? "en" : "fr"), [locale, setLocale])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark"
      write(THEME_KEY, next)
      return next
    })
  }, [])

  const t = useCallback(
    (key: DictionaryKey, vars?: Record<string, string | number>) => {
      let s: string = dictionaries[locale][key] ?? fr[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [locale],
  )

  const value = useMemo(
    () => ({ locale, setLocale, toggleLocale, theme, toggleTheme, t }),
    [locale, setLocale, toggleLocale, theme, toggleTheme, t],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error("usePreferences doit être utilisé dans <PreferencesProvider>")
  return ctx
}

/** Raccourci pour la traduction. */
export function useT() {
  return usePreferences().t
}
