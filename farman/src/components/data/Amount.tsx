"use client";

import { formatMoney } from "@/lib/format";
import { useLang } from "@/lib/i18n/provider";
import { useCanSeeAmounts } from "@/lib/services/scope";
import { cn } from "@/lib/cn";

/** The single money renderer: renders nothing for an agency manager (R4). */
export function Amount({ value, className, signed }: { value: number | null | undefined; className?: string; signed?: boolean }) {
  const can = useCanSeeAmounts();
  const { lang } = useLang();
  if (!can || value === null || value === undefined) return null;
  const s = formatMoney(Math.abs(value), lang);
  // Non-breaking space: the sign never wraps away from the amount.
  const neg = `−\u00a0${s}`;
  return <span className={cn("whitespace-nowrap font-mono tabular", className)}>{value < 0 ? neg : signed ? `+\u00a0${s}` : s}</span>;
}
