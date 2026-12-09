import Link from "next/link"
import { Fragment, type ReactNode } from "react"

export interface Crumb {
  label: string
  href?: string
}

/**
 * En-tête de page : fil d'Ariane cliquable `Ferme › Ligne › Enclos › Lot`
 * (R3 du design system), titre PT Serif, actions à droite.
 */
export function PageHeader({
  crumbs,
  title,
  description,
  actions,
}: {
  crumbs?: Crumb[]
  title: string
  description?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 font-label text-label-sm text-on-surface-variant">
            {crumbs.map((c, i) => {
              const last = i === crumbs.length - 1
              return (
                <Fragment key={`${c.label}-${i}`}>
                  {i > 0 && <span aria-hidden>›</span>}
                  {c.href && !last ? (
                    <Link href={c.href} className="hover:text-primary hover:underline">
                      {c.label}
                    </Link>
                  ) : (
                    <span className={last ? "text-primary" : undefined} aria-current={last ? "page" : undefined}>
                      {c.label}
                    </span>
                  )}
                </Fragment>
              )
            })}
          </nav>
        )}
        <h1 className="font-headline text-headline-md text-balance text-primary sm:text-headline-lg">{title}</h1>
        {description && <p className="max-w-2xl text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
