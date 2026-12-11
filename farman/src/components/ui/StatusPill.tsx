import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleDashed, Clock, Info, MinusCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export type Tone = "success" | "warning" | "error" | "neutral" | "info" | "pending";

const tones: Record<Tone, string> = {
  success: "bg-success-container text-on-success-container",
  warning: "bg-warning-container text-on-warning-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-highest text-on-surface-variant",
  info: "bg-primary-container text-on-primary-container",
  pending: "bg-tertiary-container text-on-tertiary-container",
};
const icons: Record<Tone, ReactNode> = {
  success: <CheckCircle2 className="size-3.5" aria-hidden />,
  warning: <AlertTriangle className="size-3.5" aria-hidden />,
  error: <XCircle className="size-3.5" aria-hidden />,
  neutral: <MinusCircle className="size-3.5" aria-hidden />,
  info: <Info className="size-3.5" aria-hidden />,
  pending: <Clock className="size-3.5" aria-hidden />,
};

/** Color is never the only signal: every pill carries an icon and a word. */
export function StatusPill({ tone, children, icon, className }: { tone: Tone; children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-label-sm font-semibold", tones[tone], className)}>
      {icon ?? icons[tone]}
      {children}
    </span>
  );
}

export function Dot({ tone }: { tone: Tone }) {
  return <CircleDashed className={cn("size-3", tone === "success" ? "text-success" : tone === "error" ? "text-error" : "text-warning")} aria-hidden />;
}
