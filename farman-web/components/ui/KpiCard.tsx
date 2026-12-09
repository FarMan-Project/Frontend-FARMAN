import { cn } from "@/lib/cn"
import { UNKNOWN } from "@/lib/format"

/**
 * Indicateur clé. Données honnêtes (R5/R6) : une valeur inconnue s'affiche
 * `—` avec son explication, jamais 0 ; la base de calcul est toujours
 * visible (`1 230 œufs / 1 500 poules`). Aucun compteur animé.
 */
export function KpiCard({
  label,
  value,
  basis,
  unknownReason,
  tone = "default",
  mono = false,
  className,
}: {
  label: string
  /** `null` = donnée insuffisante. */
  value: string | null
  basis?: string
  unknownReason?: string
  tone?: "default" | "success" | "error" | "warning"
  /** Police mono pour montants et quantités. */
  mono?: boolean
  className?: string
}) {
  const color = {
    default: "text-primary",
    success: "text-success",
    error: "text-error",
    warning: "text-warning",
  }[tone]
  const unknown = value === null
  return (
    <article
      className={cn(
        "flex flex-col gap-1 rounded-card border border-outline-variant bg-surface-container-lowest p-4",
        className,
      )}
    >
      <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
      <p
        className={cn(
          "text-headline-md tabular-nums",
          mono ? "font-mono font-bold" : "font-headline",
          unknown ? "text-on-surface-variant" : color,
        )}
        title={unknown ? unknownReason : undefined}
      >
        {unknown ? UNKNOWN : value}
      </p>
      {(basis || (unknown && unknownReason)) && (
        <span className="text-body-sm text-on-surface-variant">{unknown ? unknownReason : basis}</span>
      )}
    </article>
  )
}
