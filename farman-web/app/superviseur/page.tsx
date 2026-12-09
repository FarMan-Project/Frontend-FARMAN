"use client"

import Link from "next/link"
import { services } from "@/lib/services"
import { useServiceQuery } from "@/lib/hooks"
import { cn } from "@/lib/cn"
import { formatDate, formatNumber, formatWeekAge } from "@/lib/format"
import { entryStatus, isActive, lastEntryDate } from "@/lib/rules/indicators"
import { SUPERVISOR_BASE } from "@/lib/navigation"
import { usePreferences } from "@/providers/PreferencesProvider"
import { ButtonLink } from "@/components/ui/Button"
import { Callout, EmptyState, Skeleton } from "@/components/ui/Feedback"
import { Icon } from "@/components/ui/Icon"
import { EntryStatusPill, PenStatusPill } from "@/components/domain/Pills"

const today = () => new Date().toISOString().slice(0, 10)

/**
 * SU-01 · Prise de poste et vue du jour (maquette sup_01).
 * Aucun montant (R4) ; enclos en vide sanitaire visibles mais exclus des saisies attendues.
 */
export default function SupervisorTodayPage() {
  const { t, locale } = usePreferences()
  const q = useServiceQuery(
    async (ctx) => {
      const [pens, batches, journal, alerts] = await Promise.all([
        services.farm.pens(ctx),
        services.batches.list(ctx),
        services.journal.list(ctx),
        services.alerts.list(ctx),
      ])
      return { pens, batches, journal, alerts }
    },
    [],
  )

  if (q.error) return <Callout tone="error" title={q.error.message} />
  if (q.loading || !q.data) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-card" />
        ))}
      </div>
    )
  }

  const { pens, batches, journal, alerts } = q.data
  const day = today()

  if (pens.length === 0) {
    return (
      <EmptyState icon="fence" title={t("sup.today.noPens")}>
        {t("sup.today.noPensBody")}
      </EmptyState>
    )
  }

  // Ordre de travail : en retard, puis dues, puis reçues, puis enclos sans saisie attendue.
  const rank = { late: 0, due: 1, received: 2 } as const
  const rows = pens
    .map((pen) => {
      const batch = batches.find((b) => b.penId === pen.id && isActive(b))
      const planned = batches.find((b) => b.penId === pen.id && b.status === "planned")
      const status = pen.status === "active" && batch ? entryStatus(lastEntryDate(batch.id, journal), day) : null
      return { pen, batch, planned, status }
    })
    .sort((a, b) => (a.status ? rank[a.status] : 9) - (b.status ? rank[b.status] : 9))

  const healthAlerts = alerts.filter((a) => a.rule === "vaccination_missed" || a.rule === "vet_stock_missing")

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-headline text-headline-md text-balance text-primary">{t("sup.today.title")}</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <ButtonLink href={`${SUPERVISOR_BASE}/moi`} icon="cloud_download">
          {t("sup.today.prepareOffline")}
        </ButtonLink>
        <ButtonLink href={`${SUPERVISOR_BASE}/lots`} icon="add">
          {t("sup.today.installBatch")}
        </ButtonLink>
      </div>

      {healthAlerts.length > 0 && (
        <section className="flex flex-col gap-2" aria-label={t("sup.today.health")}>
          {healthAlerts.map((a) => (
            <Link key={a.id} href={`${SUPERVISOR_BASE}/alertes`}>
              <Callout tone="error" title={a.title} action={<Icon name="chevron_right" className="text-on-error-container" />}>
                {a.target.label} · <span className="font-mono">{a.evidence}</span>
              </Callout>
            </Link>
          ))}
        </section>
      )}

      <ul className="flex flex-col gap-3">
        {rows.map(({ pen, batch, planned, status }) => {
          const actionable = status === "due" || status === "late"
          const body = (
            <>
              <div className="flex items-start justify-between gap-2">
                <span className="font-headline text-title-md text-primary">{pen.name}</span>
                {status ? <EntryStatusPill status={status} /> : <PenStatusPill status={pen.status} />}
              </div>
              {batch ? (
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {batch.code} · {t("sup.today.subjects", { count: formatNumber(batch.currentCount, locale) })} · {formatWeekAge(batch.hatchDate)}
                </span>
              ) : (
                <span className="text-body-sm text-on-surface-variant">
                  {pen.status === "active" ? t("sup.today.empty") : t("sup.today.noEntryExpected")}
                </span>
              )}
              {planned && (
                <span className="inline-flex items-center gap-1 text-body-sm text-on-surface-variant">
                  <Icon name="event" size={16} />
                  {t("sup.today.plannedArrival", { date: formatDate(planned.plannedArrival!, locale), count: formatNumber(planned.initialCount, locale) })}
                </span>
              )}
              {actionable && (
                <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                  {t("sup.today.tapToEnter")} <Icon name="chevron_right" size={18} />
                </span>
              )}
            </>
          )
          const cls = cn(
            "flex flex-col gap-2 rounded-card p-4",
            status === "late" && "border-2 border-error bg-surface-container-lowest",
            status === "due" && "border-2 border-warning bg-surface-container-lowest",
            status === "received" && "border border-outline-variant bg-surface-container-lowest",
            !status && "border border-outline-variant bg-surface-container-low",
          )
          return (
            <li key={pen.id}>
              {actionable ? (
                <Link href={`${SUPERVISOR_BASE}/saisie?enclos=${pen.id}`} className={cn(cls, "min-h-12 transition-colors duration-100 hover:bg-surface-container-low")}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
