"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Tabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: ReactNode; count?: number }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("no-scrollbar flex gap-1 overflow-x-auto border-b border-outline-variant", className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          type="button"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "relative -mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-label-lg font-semibold transition-app",
            value === t.value ? "border-primary text-on-surface" : "border-transparent text-on-surface-variant hover:text-on-surface",
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="rounded-full bg-surface-high px-1.5 font-mono text-label-sm">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full border font-mono text-label-md",
              i < current ? "border-success bg-success text-on-success" : i === current ? "border-primary bg-primary text-on-primary" : "border-outline-variant text-on-surface-variant",
            )}
            aria-current={i === current ? "step" : undefined}
          >
            {i + 1}
          </span>
          <span className={cn("hidden text-label-md sm:inline", i === current ? "font-semibold text-on-surface" : "text-on-surface-variant")}>{s}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 bg-outline-variant" />}
        </li>
      ))}
    </ol>
  );
}
