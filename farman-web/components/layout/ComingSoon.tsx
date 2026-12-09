"use client"

import type { DictionaryKey } from "@/lib/i18n/fr"
import { useT } from "@/providers/PreferencesProvider"
import { EmptyState } from "@/components/ui/Feedback"
import { PageHeader, type Crumb } from "@/components/ui/PageHeader"

/**
 * Écran pas encore construit. Affiche honnêtement les workflows qu'il
 * servira et ses maquettes de référence, plutôt qu'un faux contenu.
 */
export function ComingSoon({
  title,
  crumbs,
  workflows,
  refs,
}: {
  title: DictionaryKey | string
  crumbs?: Crumb[]
  workflows: string[]
  refs: string[]
}) {
  const t = useT()
  const label = title.includes(".") ? t(title as DictionaryKey) : title
  return (
    <div className="flex flex-col gap-6">
      <PageHeader crumbs={crumbs} title={label} />
      <EmptyState icon="construction" title={t("common.comingSoon.title")}>
        <p>{t("common.comingSoon.body")}</p>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-left">
          <dt className="font-label text-label-sm">{t("common.workflow")}</dt>
          <dd className="font-mono text-mono-sm">{workflows.join(" · ")}</dd>
          <dt className="font-label text-label-sm">{t("common.reference")}</dt>
          <dd className="font-mono text-mono-sm">{refs.join(" · ")}</dd>
        </dl>
      </EmptyState>
    </div>
  )
}
