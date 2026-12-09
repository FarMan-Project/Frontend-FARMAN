"use client"

import Link from "next/link"
import { services } from "@/lib/services"
import { useServiceQuery } from "@/lib/hooks"
import { formatMoney, formatNumber, formatPercent, formatWeekAge, formatDate } from "@/lib/format"
import {
  entryStatus,
  isActive,
  lastEntryDate,
  layingRate,
  penForecastOccupancy,
  penOccupancy,
  periodMortality,
  presentHeadcount,
  provisionalResult,
} from "@/lib/rules/indicators"
import { OWNER_BASE } from "@/lib/navigation"
import { useSession } from "@/providers/AuthProvider"
import { usePreferences } from "@/providers/PreferencesProvider"
import { ButtonLink } from "@/components/ui/Button"
import { Card, CardHeader } from "@/components/ui/Card"
import { Callout, PageSkeleton } from "@/components/ui/Feedback"
import { KpiCard } from "@/components/ui/KpiCard"
import { PageHeader } from "@/components/ui/PageHeader"
import { BatchStatusPill, EntryStatusPill, OccupancyBar } from "@/components/domain/Pills"

const today = () => new Date().toISOString().slice(0, 10)
const daysBefore = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10)

/** PR-18 · Tableau de bord d'exploitation (maquette own_01, mise en page 8/4). */
export default function OwnerDashboardPage() {
  const { t, locale } = usePreferences()
  const { farm } = useSession()
  const q = useServiceQuery(
    async (ctx) => {
      const [batches, pens, lines, journal, alerts] = await Promise.all([
        services.batches.list(ctx),
        services.farm.pens(ctx),
        services.farm.lines(ctx),
        services.journal.list(ctx),
        services.alerts.list(ctx),
      ])
      return { batches, pens, lines, journal, alerts }
    },
    [],
  )

  if (q.loading || !q.data) return q.error ? <Callout tone="error" title={q.error.message} /> : <PageSkeleton />

  const { batches, pens, lines, journal, alerts } = q.data
  const currency = farm?.currency ?? "XAF"
  const day = today()
  const active = batches.filter(isActive)
  const laying = layingRate(batches, journal, day)
  const mortality = periodMortality(batches, journal, daysBefore(6), day)
  const result = provisionalResult(batches)
  const penById = new Map(pens.map((p) => [p.id, p]))
  const lineById = new Map(lines.map((l) => [l.id, l]))
  const activeAlerts = alerts.filter((a) => a.status === "active" || a.status === "acknowledged")
  const occupancyPens = pens.filter((p) => p.status === "active")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        crumbs={[{ label: farm?.name ?? "", href: OWNER_BASE }, { label: t("nav.dashboard") }]}
        title={t("dash.title")}
        actions={
          <ButtonLink href={`${OWNER_BASE}/lots`} variant="primary" icon="add">
            {t("dash.planBatch")}
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <section aria-label={t("dash.kpis")} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <KpiCard
              label={t("dash.kpi.result")}
              mono
              value={result ? formatMoney(result.value, currency, { locale, signed: true }) : null}
              tone={result ? (result.value >= 0 ? "success" : "error") : "default"}
              basis={
                result
                  ? result.excluded.length
                    ? t("dash.kpi.resultExcluded", { codes: result.excluded.join(", ") })
                    : t("dash.kpi.resultBasis", { count: result.included })
                  : undefined
              }
              unknownReason={t("dash.kpi.resultUnknown")}
            />
            <KpiCard
              label={t("dash.kpi.laying")}
              value={laying ? formatPercent(laying.value, locale) : null}
              basis={laying ? t("dash.kpi.layingBasis", { eggs: formatNumber(laying.numerator, locale), hens: formatNumber(laying.denominator, locale) }) : undefined}
              unknownReason={t("dash.kpi.layingUnknown")}
            />
            <KpiCard
              label={t("dash.kpi.mortality")}
              value={mortality ? formatPercent(mortality.value, locale, 2) : null}
              tone={mortality && mortality.value > 2 ? "error" : "default"}
              basis={mortality ? t("dash.kpi.mortalityBasis", { dead: mortality.numerator, head: formatNumber(mortality.denominator, locale) }) : undefined}
              unknownReason={t("dash.kpi.mortalityUnknown")}
            />
            <KpiCard
              label={t("dash.kpi.headcount")}
              mono
              value={formatNumber(presentHeadcount(batches), locale)}
              basis={t("dash.kpi.headcountBasis", { count: active.length })}
            />
          </section>

          <Card className="overflow-hidden">
            <CardHeader
              title={t("dash.batches")}
              action={
                <Link href={`${OWNER_BASE}/lots`} className="inline-flex min-h-11 items-center font-label text-label-md text-primary hover:underline">
                  {t("common.seeAll")}
                </Link>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-outline-variant bg-surface-container">
                  <tr>
                    {(["batch", "location", "age", "status", "entry", "result"] as const).map((c) => (
                      <th key={c} scope="col" className={`whitespace-nowrap px-4 py-3 font-label text-label-md ${c === "result" ? "text-right" : ""}`}>
                        {t(`dash.col.${c}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high">
                  {active.map((b) => {
                    const pen = penById.get(b.penId)
                    const line = pen ? lineById.get(pen.lineId) : undefined
                    const last = lastEntryDate(b.id, journal)
                    const res = b.cumulativeCost !== undefined ? (b.cumulativeRevenue ?? 0) - b.cumulativeCost : null
                    return (
                      <tr key={b.id} className="hover:bg-surface-container-low">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-mono-sm font-semibold text-primary">{b.code}</td>
                        <td className="px-4 py-3">
                          <span className="block whitespace-nowrap font-label text-label-md">{pen?.name}</span>
                          <span className="block whitespace-nowrap text-body-sm text-on-surface-variant">{line?.name}</span>
                        </td>
                        <td className="px-4 py-3 font-mono text-mono-sm">{formatWeekAge(b.hatchDate)}</td>
                        <td className="px-4 py-3">
                          <BatchStatusPill status={b.status} />
                        </td>
                        <td className="px-4 py-3" title={last ? t("entry.last", { date: formatDate(last, locale) }) : t("entry.none")}>
                          <EntryStatusPill status={entryStatus(last, day)} />
                        </td>
                        <td
                          className={`whitespace-nowrap px-4 py-3 text-right font-mono text-mono-sm tabular-nums ${
                            res === null ? "text-on-surface-variant" : res >= 0 ? "font-semibold text-success" : "font-semibold text-error"
                          }`}
                        >
                          {res === null ? t("dash.toFill") : formatMoney(res, currency, { locale, signed: true })}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <Card className="flex flex-col gap-3 p-4 sm:p-6">
            <h2 className="font-headline text-title-md text-primary">{t("dash.alerts")}</h2>
            {activeAlerts.length === 0 && <p className="text-body-md text-on-surface-variant">{t("dash.noAlerts")}</p>}
            {activeAlerts.map((a) => (
              <Callout key={a.id} tone={a.severity === "critical" ? "error" : a.severity === "warning" ? "warning" : "info"} title={a.title}>
                <span className="block">{a.target.label}</span>
                <span className="block font-mono text-mono-sm">{a.evidence}</span>
              </Callout>
            ))}
          </Card>

          <Card className="flex flex-col gap-4 p-4 sm:p-6">
            <div>
              <h2 className="font-headline text-title-md text-primary">{t("dash.occupancy")}</h2>
              <p className="text-body-sm text-on-surface-variant">{t("dash.occupancyLegend")}</p>
            </div>
            {occupancyPens.map((p) => (
              <div key={p.id} className="flex flex-col gap-1">
                <span className="font-label text-label-md">{p.name}</span>
                <OccupancyBar
                  real={penOccupancy(p, batches)}
                  forecast={penForecastOccupancy(p, batches)}
                  unit={t(p.capacityUnit === "eggs" ? "unit.eggs" : "unit.subjects")}
                />
              </div>
            ))}
          </Card>
        </aside>
      </div>
    </div>
  )
}
