import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"

/**
 * Carte niveau 1 : fond blanc, bordure 1 px `outline-variant`, aucune ombre
 * (lisibilité en plein soleil, farman_design_system.md « Elevation »).
 */
export function Card({ className, ...rest }: ComponentProps<"section">) {
  return (
    <section
      className={cn("rounded-card border border-outline-variant bg-surface-container-lowest", className)}
      {...rest}
    />
  )
}

/** En-tête de carte : titre PT Serif + action secondaire éventuelle. */
export function CardHeader({ title, action, className }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-b border-outline-variant px-4 py-4 sm:px-6", className)}>
      <h2 className="font-headline text-title-md text-primary">{title}</h2>
      {action}
    </div>
  )
}
