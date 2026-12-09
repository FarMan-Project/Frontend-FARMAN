"use client"

import type { BatchStatus, PenStatus } from "@/lib/domain/types"
import { cn } from "@/lib/cn"
import { formatNumber, formatPercent } from "@/lib/format"
import type { Ratio } from "@/lib/rules/indicators"
import { usePreferences } from "@/providers/PreferencesProvider"
import { StatusPill, type Tone } from "@/components/ui/StatusPill"

const batchTone: Record<BatchStatus, { tone: Tone; icon: string }> = {
  planned: { tone: "info", icon: "event" },
  installed: { tone: "success", icon: "home" },
  producing: { tone: "success", icon: "egg" },
  exiting: { tone: "warning", icon: "logout" },
  closed: { tone: "neutral", icon: "lock" },
}

export function BatchStatusPill({ status }: { status: BatchStatus }) {
  const { t } = usePreferences()
  const s = batchTone[status]
  return (
    <StatusPill tone={s.tone} icon={s.icon}>
      {t(`batch.status.${status}`)}
    </StatusPill>
  )
}

const penTone: Record<PenStatus, { tone: Tone; icon: string }> = {
  active: { tone: "success", icon: "check_circle" },
  sanitary_break: { tone: "neutral", icon: "sanitizer" },
  out_of_service: { tone: "neutral", icon: "block" },
}

export function PenStatusPill({ status }: { status: PenStatus }) {
  const { t } = usePreferences()
  const s = penTone[status]
  return (
    <StatusPill tone={s.tone} icon={s.icon}>
      {t(`pen.status.${status}`)}
    </StatusPill>
  )
}

export function EntryStatusPill({ status }: { status: "received" | "due" | "late" }) {
  const { t } = usePreferences()
  const map = {
    received: { tone: "success", icon: "check_circle" },
    due: { tone: "warning", icon: "edit_note" },
    late: { tone: "error", icon: "schedule" },
  } as const
  return (
    <StatusPill tone={map[status].tone} icon={map[status].icon}>
      {t(`entry.${status}`)}
    </StatusPill>
  )
}

/**
 * Jauge de remplissage d'un enclos : réelle (plein) et prévisionnelle
 * (hachuré). Au-delà de 100 %, la jauge passe en rouge (dépassement jamais
 * silencieux, CdC §3.2).
 */
export function OccupancyBar({ real, forecast, unit }: { real: Ratio; forecast?: Ratio; unit: string }) {
  const { locale } = usePreferences()
  const over = (forecast ?? real).value > 100
  const realW = Math.min(real.value, 100)
  const fcW = forecast ? Math.min(forecast.value, 100) : realW
  return (
    <div className="flex flex-col gap-1">
      <div className="relative h-2.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden>
        {forecast && fcW > realW && (
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[repeating-linear-gradient(45deg,var(--sage)_0_4px,transparent_4px_8px)]"
            style={{ width: `${fcW}%` }}
          />
        )}
        <div className={cn("absolute inset-y-0 left-0 rounded-full", over ? "bg-error" : "bg-secondary")} style={{ width: `${realW}%` }} />
      </div>
      <p className={cn("font-mono text-mono-sm tabular-nums", over ? "text-error" : "text-on-surface-variant")}>
        {formatNumber(real.numerator, locale)} / {formatNumber(real.denominator, locale)} {unit} · {formatPercent(real.value, locale, 0)}
        {forecast && forecast.numerator !== real.numerator && ` → ${formatPercent(forecast.value, locale, 0)}`}
      </p>
    </div>
  )
}
