"use client"

import { services } from "@/lib/services"
import type { FarmStatus } from "@/lib/domain/types"
import { useServiceQuery } from "@/lib/hooks"
import { formatDate } from "@/lib/format"
import { ADMIN_BASE } from "@/lib/navigation"
import { usePreferences } from "@/providers/PreferencesProvider"
import { ButtonLink } from "@/components/ui/Button"
import { Card, CardHeader } from "@/components/ui/Card"
import { Callout, PageSkeleton } from "@/components/ui/Feedback"
import { KpiCard } from "@/components/ui/KpiCard"
import { PageHeader } from "@/components/ui/PageHeader"
import { StatusPill, type Tone } from "@/components/ui/StatusPill"

const statusTone: Record<FarmStatus, { tone: Tone; icon: string }> = {
  active: { tone: "success", icon: "check_circle" },
  suspended: { tone: "error", icon: "block" },
  pending_owner: { tone: "warning", icon: "hourglass_top" },
}

/** SA-01 · Supervision des fermes (maquette adm_01) : métadonnées seules. */
export default function AdminDashboardPage() {
  const { t, locale } = usePreferences()
  const q = useServiceQuery((ctx) => services.platform.farms(ctx), [])

  if (q.error) return <Callout tone="error" title={q.error.message} />
  if (q.loading || !q.data) return <PageSkeleton />

  const farms = q.data
  const count = (s: FarmStatus) => farms.filter((f) => f.status === s).length

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("adm.title")}
        description={t("adm.privacy")}
        actions={
          <ButtonLink href={`${ADMIN_BASE}/fermes`} variant="primary" icon="add">
            {t("nav.newFarm")}
          </ButtonLink>
        }
      />
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label={t("adm.kpi.active")} value={String(count("active"))} tone="success" />
        <KpiCard label={t("adm.kpi.suspended")} value={String(count("suspended"))} />
        <KpiCard label={t("adm.kpi.pending")} value={String(count("pending_owner"))} tone={count("pending_owner") ? "warning" : "default"} />
        <KpiCard label={t("adm.kpi.total")} value={String(farms.length)} />
      </section>
      <Card className="overflow-hidden">
        <CardHeader title={t("adm.recent")} />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline-variant bg-surface-container">
              <tr>
                {(["farm", "code", "organization", "created", "status"] as const).map((c) => (
                  <th key={c} scope="col" className="whitespace-nowrap px-4 py-3 font-label text-label-md">
                    {t(`adm.col.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {farms.map((f) => (
                <tr key={f.id} className="hover:bg-surface-container-low">
                  <td className="px-4 py-3 font-label text-label-md text-primary">{f.name}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{f.code}</td>
                  <td className="px-4 py-3 text-body-sm">{f.organization}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{formatDate(f.createdAt.slice(0, 10), locale)}</td>
                  <td className="px-4 py-3">
                    <StatusPill tone={statusTone[f.status].tone} icon={statusTone[f.status].icon}>
                      {t(`farm.status.${f.status}`)}
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
