"use client";

import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Field input (Pages §4): numeric keypad, ± buttons ≥48px, visible unit,
 * suggested value styled distinctly from an entered value.
 */
export function NumberStepper({
  value,
  onChange,
  unit,
  step = 1,
  min = 0,
  max,
  suggested,
  decimals = 0,
  label,
  id: idProp,
  invalid,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  suggested?: number | null;
  decimals?: number;
  label: string;
  id?: string;
  invalid?: boolean;
}) {
  const auto = useId();
  const id = idProp ?? auto;
  const isSuggested = value === null && suggested !== null && suggested !== undefined;
  const shown = value ?? suggested ?? null;
  const clamp = (n: number) => {
    let v = Math.max(min, n);
    if (max !== undefined) v = Math.min(max, v);
    return Number(v.toFixed(decimals));
  };
  return (
    <div className={cn("flex h-14 items-stretch overflow-hidden rounded border bg-surface-lowest", invalid ? "border-error" : "border-outline")}>
      <button type="button" aria-label={`${label} −${step}`} onClick={() => onChange(clamp((shown ?? 0) - step))} className="flex w-14 shrink-0 items-center justify-center border-r border-outline-variant text-on-surface transition-app hover:bg-surface-high active:bg-surface-highest">
        <Minus className="size-5" />
      </button>
      <div className="relative flex min-w-0 flex-1 items-center">
        <input
          id={id}
          aria-label={label}
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          value={shown === null ? "" : String(shown)}
          onChange={(e) => {
            const raw = e.target.value.replace(",", ".").replace(/[^\d.]/g, "");
            if (raw === "") return onChange(null);
            const n = Number(raw);
            if (!Number.isNaN(n)) onChange(n);
          }}
          className={cn(
            "h-full w-full bg-transparent px-3 text-center font-mono text-headline-md tabular focus:outline-none",
            isSuggested ? "italic text-on-surface-variant/70" : "text-on-surface",
          )}
        />
        {unit && <span className="pointer-events-none absolute right-3 text-label-md font-semibold text-on-surface-variant">{unit}</span>}
      </div>
      <button type="button" aria-label={`${label} +${step}`} onClick={() => onChange(clamp((shown ?? 0) + step))} className="flex w-14 shrink-0 items-center justify-center border-l border-outline-variant text-on-surface transition-app hover:bg-surface-high active:bg-surface-highest">
        <Plus className="size-5" />
      </button>
    </div>
  );
}
