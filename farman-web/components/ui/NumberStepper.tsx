"use client"

import { useId } from "react"
import { cn } from "@/lib/cn"
import { useT } from "@/providers/PreferencesProvider"
import { Icon } from "./Icon"

/**
 * Saisie numérique « gants » (ergonomie terrain, CdC §4.3) : boutons
 * − / + de 48 px, pavé numérique natif, chiffres en police mono.
 * `suggested` marque une valeur pré-remplie qui doit être confirmée :
 * elle n'est jamais validée silencieusement (CdC §4.2.5).
 */
export function NumberStepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max,
  unit,
  suggested = false,
  hint,
  disabled,
}: {
  label: string
  value: number | ""
  onChange: (v: number | "") => void
  step?: number
  min?: number
  max?: number
  unit?: string
  suggested?: boolean
  hint?: string
  disabled?: boolean
}) {
  const id = useId()
  const t = useT()
  const clamp = (n: number) => Math.max(min, max !== undefined ? Math.min(max, n) : n)
  const bump = (delta: number) => onChange(clamp((value === "" ? 0 : value) + delta))
  const btn =
    "inline-flex min-h-12 min-w-12 items-center justify-center rounded-btn border border-outline bg-surface-container-lowest text-on-surface hover:bg-surface-container disabled:opacity-40"

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-center justify-between gap-2 font-label text-label-md">
        <span>
          {label}
          {unit && <span className="text-on-surface-variant"> ({unit})</span>}
        </span>
        {suggested && (
          <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2 py-0.5 text-label-sm text-on-tertiary-container">
            <Icon name="history" size={16} />
            {t("form.suggested")}
          </span>
        )}
      </label>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} onClick={() => bump(-step)} disabled={disabled} aria-label={t("form.decrease", { label })}>
          <Icon name="remove" size={24} />
        </button>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value === "" ? "" : clamp(Number(e.target.value)))}
          className={cn(
            "min-h-12 min-w-0 flex-1 rounded-btn border bg-surface-container-lowest text-center font-mono text-headline-md tabular-nums text-on-surface",
            suggested ? "border-dashed border-tertiary bg-tertiary-container/30" : "border-outline-variant",
          )}
        />
        <button type="button" className={btn} onClick={() => bump(step)} disabled={disabled} aria-label={t("form.increase", { label })}>
          <Icon name="add" size={24} />
        </button>
      </div>
      {hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
    </div>
  )
}
