import { cn } from "@/lib/cn"
import { LogoPrincipal } from "@/components/brand/Logo"
import { Icon } from "@/components/ui/Icon"
import { StatusPill } from "@/components/ui/StatusPill"

/**
 * Aperçus du produit construits en HTML (et non en photos de stock) :
 * on montre le vrai produit et de vraies données d'exploitation
 * (farman_design_system.md, « Tactile & Honest Product Immersion »).
 * Ces maquettes sont décoratives : masquées aux lecteurs d'écran.
 */

/** Médaillon de marque entouré d'étiquettes opérationnelles réelles. */
export function BrandMedallion({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative mx-auto aspect-square w-full max-w-[420px]", className)}>
      <div className="absolute inset-[6%] rounded-full border border-white/15 bg-cream" />
      <div className="absolute inset-[14%] grid place-items-center">
        <LogoPrincipal className="h-full w-full dark:bg-transparent dark:p-0" />
      </div>
      <span className="absolute left-0 top-[14%] rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-mono text-mono-sm text-primary shadow-overlay">
        PON-2026-014 · S18
      </span>
      <span className="absolute -right-2 top-[44%] rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-mono text-mono-sm font-bold text-success shadow-overlay">
        + 1 060 000 FCFA
      </span>
      <span className="absolute bottom-[8%] left-[6%]">
        <StatusPill tone="success" icon="cloud_done" className="shadow-overlay">
          Synchronisé à 14:32
        </StatusPill>
      </span>
    </div>
  )
}

function StepperRow({ label, value, suggested }: { label: string; value: string; suggested?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-btn border border-outline-variant bg-surface-container-lowest p-2.5">
      <div className="flex items-center justify-between">
        <span className="font-label text-[11px] text-on-surface">{label}</span>
        {suggested && <span className="rounded-full bg-tertiary-container px-1.5 text-[10px] font-semibold text-on-tertiary-container">Suggéré</span>}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="grid h-8 w-8 place-items-center rounded-btn border border-outline text-on-surface">
          <Icon name="remove" size={16} />
        </span>
        <span
          className={cn(
            "flex h-8 flex-1 items-center justify-center rounded-btn border font-mono text-[15px] font-bold text-on-surface",
            suggested ? "border-dashed border-tertiary bg-tertiary-container/30" : "border-outline-variant",
          )}
        >
          {value}
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-btn border border-outline text-on-surface">
          <Icon name="add" size={16} />
        </span>
      </div>
    </div>
  )
}

/** Téléphone du superviseur : journal de saisie hors ligne (maquette sup_03). */
export function PhoneJournal({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative mx-auto w-[280px]", className)}>
      <div className="rounded-[36px] border-[10px] border-inverse-surface bg-inverse-surface shadow-overlay">
        <div className="overflow-hidden rounded-[26px] bg-surface">
          <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container-lowest px-3 py-2">
            <div className="flex flex-col">
              <span className="font-headline text-[13px] font-bold text-primary">Ferme Akwa</span>
              <span className="text-[10px] text-on-surface-variant">Superviseur · Jean K.</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-container px-2 py-0.5 text-[10px] font-semibold text-on-warning-container">
              <Icon name="cloud_off" size={16} /> Hors ligne · 2
            </span>
          </div>
          <div className="flex flex-col gap-2 p-3">
            <span className="font-headline text-[15px] font-bold text-primary">Journal · Enclos B2</span>
            <StepperRow label="Aliment distribué (kg)" value="110" suggested />
            <StepperRow label="Collecte œufs (total)" value="780" />
            <StepperRow label="Mortalité du jour" value="0" />
            <div className="mt-1 flex h-10 items-center justify-center rounded-btn bg-primary text-[12px] font-semibold text-on-primary">
              Enregistrer hors ligne
            </div>
            <div className="rounded-btn bg-warning-container px-2 py-1.5 text-[10px] text-on-warning-container">
              Saisie en file locale · « en attente »
            </div>
          </div>
          <div className="grid grid-cols-5 border-t border-outline-variant bg-surface-container-lowest py-1.5">
            {["today", "inventory_2", "edit_note", "notifications_active", "person"].map((i, idx) => (
              <span key={i} className={cn("grid place-items-center", idx === 2 ? "text-primary" : "text-on-surface-variant")}>
                <Icon name={i} size={20} filled={idx === 2} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Bilan d'un lot côté propriétaire : coûts ventilés, recettes, résultat provisoire. */
export function LedgerCard({ className }: { className?: string }) {
  const rows = [
    { label: "Poussins (1 500 × 650)", value: "975 000", tone: "" },
    { label: "Aliment · CMP 452 FCFA/kg", value: "2 101 800", tone: "" },
    { label: "Soins et vaccins", value: "186 000", tone: "" },
    { label: "Charges ventilées", value: "157 200", tone: "" },
  ]
  return (
    <div aria-hidden className={cn("w-full max-w-[420px] rounded-sheet border border-outline-variant bg-surface-container-lowest p-5 shadow-overlay", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-mono-sm font-semibold text-primary">PON-2026-014</p>
          <p className="text-body-sm text-on-surface-variant">Ponte – Bâtiment Nord › Enclos B1 · S18</p>
        </div>
        <StatusPill tone="warning" icon="hourglass_top">
          Provisoire
        </StatusPill>
      </div>
      <div className="mt-4 divide-y divide-surface-container-high rounded-card border border-outline-variant">
        <p className="bg-surface-container px-3 py-2 font-label text-label-sm">Coûts cumulés</p>
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 px-3 py-2">
            <span className="text-body-sm">{r.label}</span>
            <span className="font-mono text-mono-sm tabular-nums">{r.value}</span>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <span className="font-label text-label-md">Total coûts</span>
          <span className="font-mono text-mono-sm font-bold tabular-nums">3 420 000</span>
        </div>
        <div className="flex items-center justify-between gap-3 px-3 py-2">
          <span className="font-label text-label-md">Recettes (œufs vendus)</span>
          <span className="font-mono text-mono-sm font-bold tabular-nums">4 480 000</span>
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <span className="font-label text-label-md text-on-surface-variant">Résultat estimé</span>
        <span className="font-mono text-headline-md font-bold tabular-nums text-success">+ 1 060 000 FCFA</span>
      </div>
    </div>
  )
}
