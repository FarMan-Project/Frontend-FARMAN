import type { ReactNode } from "react"
import { cn } from "@/lib/cn"
import { Icon } from "./Icon"

/** Bloc squelette : aucun écran vide pendant le chargement (CdC §4.3). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("rounded-btn bg-surface-container-high", className)} />
}

/** Squelette de page générique : titre, rangée d'indicateurs, tableau. */
export function PageSkeleton({ kpis = 4 }: { kpis?: number }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-live="polite">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-72" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: kpis }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-card" />
    </div>
  )
}

/** Message d'état vide ou d'information, avec action éventuelle. */
export function EmptyState({
  icon = "inbox",
  title,
  children,
  action,
  className,
}: {
  icon?: string
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-outline-variant bg-surface-container-low p-8 text-center",
        className,
      )}
    >
      <Icon name={icon} size={32} className="text-on-surface-variant" />
      <p className="font-headline text-title-md text-primary">{title}</p>
      {children && <div className="max-w-md text-body-md text-on-surface-variant">{children}</div>}
      {action}
    </div>
  )
}

type CalloutTone = "error" | "warning" | "info" | "success"

const calloutTones: Record<CalloutTone, { box: string; title: string; icon: string }> = {
  error: { box: "bg-error-container/40 border-error/30", title: "text-on-error-container", icon: "error" },
  warning: { box: "bg-warning-container/40 border-warning/30", title: "text-on-warning-container", icon: "warning" },
  info: { box: "bg-primary-container/40 border-primary/20", title: "text-on-primary-container", icon: "info" },
  success: { box: "bg-success-container/40 border-success/30", title: "text-on-success-container", icon: "check_circle" },
}

/** Encadré d'alerte (composant « Alertes à traiter » des maquettes). */
export function Callout({
  tone,
  title,
  children,
  action,
  className,
}: {
  tone: CalloutTone
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  const t = calloutTones[tone]
  return (
    <div className={cn("flex items-start gap-3 rounded-btn border p-4", t.box, className)}>
      <Icon name={t.icon} size={20} className={cn("mt-0.5", t.title)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cn("font-label text-label-md", t.title)}>{title}</span>
        {children && <div className="text-body-sm text-on-surface-variant">{children}</div>}
      </div>
      {action}
    </div>
  )
}
