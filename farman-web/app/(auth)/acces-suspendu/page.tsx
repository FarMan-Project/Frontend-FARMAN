"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { farms } from "@/lib/mock/seed"
import { useT } from "@/providers/PreferencesProvider"
import { ButtonLink } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Icon } from "@/components/ui/Icon"

/** Accès à une ferme suspendue (maquette auth_06, SA-03). */
function Suspended() {
  const t = useT()
  const params = useSearchParams()
  // Lecture des métadonnées publiques de la ferme (nom, motif) uniquement.
  const farm = farms.find((f) => f.id === params.get("ferme"))

  return (
    <Card className="flex flex-col items-center gap-4 p-8 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-surface-container-high">
        <Icon name="lock" size={32} className="text-on-surface-variant" />
      </span>
      <h1 className="font-headline text-headline-lg text-primary">{t("auth.suspended.title")}</h1>
      {farm && <p className="font-headline text-title-md">{farm.name}</p>}
      <p className="text-body-md text-on-surface-variant">{t("auth.suspended.body")}</p>
      {farm?.suspensionReason && (
        <p className="rounded-btn bg-surface-container px-3 py-2 text-body-sm">{t("auth.suspended.reason", { reason: farm.suspensionReason })}</p>
      )}
      <ButtonLink href="/choix-ferme" variant="primary" size="lg" icon="swap_horiz">
        {t("auth.suspended.other")}
      </ButtonLink>
    </Card>
  )
}

export default function SuspendedPage() {
  return (
    <Suspense>
      <Suspended />
    </Suspense>
  )
}
