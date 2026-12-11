"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";
import { defineMessages } from "@/lib/i18n/core";

const msg = defineMessages(
  { formula: "Formule", source: "Données sources", freshness: "Fraîcheur", completeness: "Complétude", explain: "Comment est calculé cet indicateur ?" },
  { formula: "Formula", source: "Source data", freshness: "Freshness", completeness: "Completeness", explain: "How is this indicator computed?" },
);

export interface Explanation {
  formula: string;
  source: string;
  freshness: string;
  completeness?: string;
}

function Popover({ explanation, label }: { explanation: Explanation; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { m } = useT(msg);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-expanded={open} aria-label={`${m.explain} ${label}`} onClick={() => setOpen((o) => !o)} className="flex size-8 items-center justify-center rounded-full text-on-surface-variant transition-app hover:bg-surface-high">
        <HelpCircle className="size-4" />
      </button>
      {open && (
        <div role="dialog" className="absolute right-0 top-9 z-30 w-72 rounded-md border border-outline-variant bg-surface-lowest p-4 text-left shadow-overlay">
          <dl className="space-y-2.5 text-body-md">
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.formula}</dt>
              <dd className="font-mono text-body-sm">{explanation.formula}</dd>
            </div>
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.source}</dt>
              <dd>{explanation.source}</dd>
            </div>
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.freshness}</dt>
              <dd>{explanation.freshness}</dd>
            </div>
            {explanation.completeness && (
              <div>
                <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.completeness}</dt>
                <dd>{explanation.completeness}</dd>
              </div>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}

/** Every figure opens its formula, sources and freshness; N/A and "provisoire" are visible states (R6). */
export function ExplainedMetric({
  label,
  value,
  unit,
  detail,
  explanation,
  provisional,
  icon,
  tone = "neutral",
  className,
}: {
  label: string;
  value: ReactNode | null;
  unit?: string;
  detail?: ReactNode;
  explanation: Explanation;
  provisional?: boolean;
  icon?: ReactNode;
  tone?: "neutral" | "terracotta" | "sage" | "navy" | "error";
  className?: string;
}) {
  const { m } = useT(common);
  const toneCls = { neutral: "bg-surface-high text-on-surface-variant", terracotta: "bg-tertiary-container text-on-tertiary-container", sage: "bg-secondary-container text-on-secondary-container", navy: "bg-primary-container text-on-primary-container", error: "bg-error-container text-on-error-container" }[tone];
  return (
    <div className={cn("relative flex flex-col rounded-md border border-outline-variant bg-surface-lowest p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {icon && <span className={cn("flex size-9 items-center justify-center rounded", toneCls)}>{icon}</span>}
          <p className="text-label-md font-semibold text-on-surface-variant">{label}</p>
        </div>
        <Popover explanation={explanation} label={label} />
      </div>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
        {value === null ? (
          <span className="font-mono text-headline-lg text-on-surface-variant" title={m.states.naHint}>
            {m.states.na}
          </span>
        ) : (
          <span className="font-mono text-headline-lg tabular text-on-surface">{value}</span>
        )}
        {value !== null && unit && <span className="text-label-md text-on-surface-variant">{unit}</span>}
        {provisional && <span className="ml-auto rounded-full border border-dashed border-outline px-2 py-0.5 text-label-sm text-on-surface-variant">{m.states.provisional}</span>}
      </div>
      {(detail || value === null) && <p className="mt-1 text-body-sm text-on-surface-variant">{value === null ? m.states.naHint : detail}</p>}
    </div>
  );
}
