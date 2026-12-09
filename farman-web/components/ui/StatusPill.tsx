import type { ReactNode } from "react"
import { cn } from "@/lib/cn"
import { Icon } from "./Icon"

/**
 * Pastille de statut (R6 du design system) : vert = normal, ambre = à
 * surveiller, rouge = risque, gris = inactif. La couleur ne porte jamais le
 * sens seule : une icône et un libellé l'accompagnent toujours.
 */
export type Tone = "success" | "warning" | "error" | "neutral" | "info"

const tones: Record<Tone, { cls: string; icon: string }> = {
  success: { cls: "bg-success-container text-on-success-container", icon: "check_circle" },
  warning: { cls: "bg-warning-container text-on-warning-container", icon: "schedule" },
  error: { cls: "bg-error-container text-on-error-container", icon: "error" },
  neutral: { cls: "bg-surface-container-high text-on-surface-variant", icon: "radio_button_unchecked" },
  info: { cls: "bg-primary-container text-on-primary-container", icon: "info" },
}

export function StatusPill({
  tone,
  children,
  icon,
  className,
}: {
  tone: Tone
  children: ReactNode
  /** Remplace l'icône par défaut du ton ; `false` pour n'en mettre aucune. */
  icon?: string | false
  className?: string
}) {
  const t = tones[tone]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 font-label text-label-sm",
        t.cls,
        className,
      )}
    >
      {icon !== false && <Icon name={icon ?? t.icon} size={16} />}
      {children}
    </span>
  )
}
