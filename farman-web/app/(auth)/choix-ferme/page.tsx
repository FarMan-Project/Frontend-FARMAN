"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useAuth } from "@/providers/AuthProvider"
import { useT } from "@/providers/PreferencesProvider"
import { Callout, PageSkeleton } from "@/components/ui/Feedback"
import { Icon } from "@/components/ui/Icon"
import { StatusPill } from "@/components/ui/StatusPill"

/** TR-01 étapes 2-3 · Choix de la ferme (maquette auth_05). */
export default function ChooseFarmPage() {
  const t = useT()
  const router = useRouter()
  const { status, pending, session, chooseFarm } = useAuth()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const choices = pending?.farms ?? session?.farms ?? []
  const nothingToChoose = status !== "loading" && choices.length === 0

  useEffect(() => {
    if (nothingToChoose) router.replace("/connexion")
  }, [nothingToChoose, router])

  if (status === "loading" || nothingToChoose) return <PageSkeleton kpis={0} />

  async function pick(farmId: string) {
    setBusy(farmId)
    setError(null)
    try {
      const outcome = await chooseFarm(farmId)
      if (outcome.kind === "redirect") router.replace(outcome.to)
      else if (outcome.kind === "suspended") router.push(`/acces-suspendu?ferme=${outcome.farm.id}`)
    } catch (e) {
      setError((e as Error).message)
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg text-primary">{t("auth.farm.title")}</h1>
        <p className="text-body-md text-on-surface-variant">{t("auth.farm.subtitle")}</p>
      </div>
      {error && <Callout tone="error" title={error} />}
      <ul className="flex flex-col gap-3">
        {choices.map(({ farm, role }) => {
          const suspended = farm.status === "suspended"
          const current = session?.farm?.id === farm.id
          return (
            <li key={farm.id}>
              <button
                type="button"
                onClick={() => pick(farm.id)}
                disabled={busy !== null}
                className="flex min-h-16 w-full items-center gap-4 rounded-card border border-outline-variant bg-surface-container-lowest p-4 text-left transition-colors duration-100 hover:border-primary disabled:opacity-60"
              >
                <Icon name={role === "owner" ? "agriculture" : "badge"} size={28} className={suspended ? "text-on-surface-variant" : "text-tertiary"} />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-headline text-title-md text-primary">{farm.name}</span>
                  <span className="text-body-sm text-on-surface-variant">
                    {suspended ? t("auth.farm.suspendedNote") : `${t("auth.farm.role", { role: t(role === "owner" ? "role.owner" : "role.supervisor") })} · ${farm.organization}`}
                  </span>
                </span>
                {suspended ? (
                  <StatusPill tone="neutral" icon="block">
                    {t("farm.status.suspended")}
                  </StatusPill>
                ) : current ? (
                  <StatusPill tone="success">{t("farm.status.active")}</StatusPill>
                ) : (
                  <span className="inline-flex items-center gap-1 font-label text-label-md text-primary">
                    {busy === farm.id ? t("common.loading") : t("common.open")}
                    <Icon name="chevron_right" />
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
