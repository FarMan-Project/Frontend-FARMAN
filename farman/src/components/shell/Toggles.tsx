"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { useLang, useT } from "@/lib/i18n/provider";
import { shell } from "@/lib/i18n/messages/shell";

const noop = () => () => {};
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const { m } = useT(shell);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? m.theme.light : m.theme.dark}
      title={dark ? m.theme.light : m.theme.dark}
      className={cn("inline-flex size-10 items-center justify-center rounded-full transition-app hover:bg-surface-high", className)}
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

/** `inverse` is for dark backgrounds such as the app sidebar. */
export function LanguageToggle({ className, inverse }: { className?: string; inverse?: boolean }) {
  const { lang, setLang } = useLang();
  const { m } = useT(shell);
  // cn() ne fusionne pas les classes : un « hidden » passé par l'appelant doit remplacer inline-flex, sinon il est sans effet.
  const hiddenByDefault = className?.split(/\s+/).includes("hidden");
  return (
    <div role="group" aria-label={m.lang.label} className={cn(!hiddenByDefault && "inline-flex", "h-9 items-center rounded-full border p-0.5 text-label-sm font-semibold", inverse ? "border-white/20" : "border-outline-variant", className)}>
      {(["fr", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={m.lang[l]}
          onClick={() => setLang(l)}
          className={cn(
            "h-full rounded-full px-2.5 uppercase transition-app",
            inverse
              ? lang === l
                ? "bg-cream text-navy"
                : "text-sidebar-muted hover:text-white"
              : lang === l
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-on-surface",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
