import { cn } from "@/lib/cn"

/**
 * Icône Material Symbols Outlined (jeu d'icônes des maquettes Stitch).
 * Décorative par défaut ; passer `label` si l'icône porte seule le sens.
 */
export function Icon({
  name,
  size = 20,
  filled = false,
  label,
  className,
}: {
  name: string
  size?: 16 | 18 | 20 | 22 | 24 | 28 | 32 | 40
  filled?: boolean
  label?: string
  className?: string
}) {
  return (
    <span
      className={cn("material-symbols-outlined", filled && "icon-filled", className)}
      style={{ fontSize: size, width: size, height: size, lineHeight: 1 }}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {name}
    </span>
  )
}
