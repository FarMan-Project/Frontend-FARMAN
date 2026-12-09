"use client";

import { formatMoney } from "@/lib/format";
import { useLang } from "@/lib/i18n/provider";
import { useCanSeeAmounts } from "@/lib/services/scope";
import { cn } from "@/lib/cn";

/** The single money renderer: renders nothing for a supervisor (R4). */
export function Amount({ value, className, signed }: { value: number | null | undefined; className?: string; signed?: boolean }) {
  const can = useCanSeeAmounts();
  const { lang } = useLang();
  if (!can || value === null || value === undefined) return null;
  const s = formatMoney(Math.abs(value), lang);
  return <span className={cn("font-mono tabular", className)}>{signed ? (value < 0 ? `− ${s}` : `+ ${s}`) : value < 0 ? `− ${s}` : s}</span>;
}
