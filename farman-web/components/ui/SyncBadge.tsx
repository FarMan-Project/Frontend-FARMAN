"use client"

import Link from "next/link"
import { useOnline } from "@/lib/hooks"
import { useT } from "@/providers/PreferencesProvider"
import { StatusPill } from "./StatusPill"

/**
 * Badge de synchronisation persistant (R9, TR-03) : `En ligne`,
 * `Hors ligne · 3 saisies en attente`. La file locale sera branchée à
 * l'étape hors ligne ; `pending` vaut 0 d'ici là.
 */
export function SyncBadge({ href, pending = 0 }: { href?: string; pending?: number }) {
  const online = useOnline()
  const t = useT()

  const pill = !online ? (
    <StatusPill tone="warning" icon="cloud_off">
      {t("sync.offline")}
      {pending > 0 && ` · ${t("sync.pending", { count: pending })}`}
    </StatusPill>
  ) : pending > 0 ? (
    <StatusPill tone="warning" icon="cloud_upload">
      {t("sync.pending", { count: pending })}
    </StatusPill>
  ) : (
    <StatusPill tone="success" icon="cloud_done">
      {t("sync.online")}
    </StatusPill>
  )

  return href ? (
    <Link href={href} className="inline-flex min-h-11 items-center">
      {pill}
    </Link>
  ) : (
    pill
  )
}
