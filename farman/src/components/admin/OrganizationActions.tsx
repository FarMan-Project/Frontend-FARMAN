"use client";

import { useState, type ReactNode } from "react";
import { Ban, CheckCircle2, Eye, PauseCircle, PlayCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { ConfirmWithReason } from "@/components/ui/Overlay";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useSession } from "@/lib/session";
import { call } from "@/lib/sync/engine";
import { DECISIONS, TRANSITIONS, canApply, type OrganizationDecision } from "@/lib/domain/organizationLifecycle";
import type { Organization } from "@/lib/domain/types";

const ICON: Record<OrganizationDecision, ReactNode> = {
  approve: <CheckCircle2 className="size-4" />,
  reject: <Ban className="size-4" />,
  suspend: <PauseCircle className="size-4" />,
  reopen: <PlayCircle className="size-4" />,
  close: <Trash2 className="size-4" />,
};
const DANGER: OrganizationDecision[] = ["reject", "suspend", "close"];

/**
 * Décisions de la plateforme sur une organisation (PLAN-V2.md, 2.4). Toutes les actions restent visibles ;
 * une action impossible dans l'état courant est désactivée et dit pourquoi (TRANSITIONS).
 * `compact` : boutons-icônes pour une ligne de tableau ; sinon boutons avec libellé (fiche).
 */
export function OrganizationActions({ organization, compact, viewHref }: { organization: Organization; compact?: boolean; viewHref?: string }) {
  const { m, f } = useT(admin);
  const a = m.actions;
  const c = useT(common).m;
  const { ctx } = useSession();
  const toast = useToast();
  const [open, setOpen] = useState<OrganizationDecision | null>(null);
  const [typed, setTyped] = useState("");

  const unavailable = (d: OrganizationDecision) =>
    canApply(d, organization.status) ? null : f(a.unavailable, { statuses: TRANSITIONS[d].from.map((s) => c.organizationStatus[s].toLocaleLowerCase()).join(a.or) });

  const run = async (d: OrganizationDecision, reason: string) => {
    const r = await call(ctx, { type: `organization.${d}`, payload: { organizationId: organization.id, reason } });
    toast(r.status === "confirmed" ? { kind: "success", title: a.done[d] } : { kind: "error", title: errorText(c.errors, r.message) });
  };

  return (
    <>
      <div className={cn("flex flex-wrap items-center", compact ? "gap-0.5" : "gap-2")} onClick={(e) => e.stopPropagation()}>
        {DECISIONS.map((d) => {
          const why = unavailable(d);
          const label = why ? `${a[d]} · ${why}` : a[d];
          const onClick = () => {
            if (why) return;
            setTyped("");
            setOpen(d);
          };
          // aria-disabled plutôt que disabled : le bouton garde le focus et son infobulle explique le refus.
          return compact ? (
            <button
              key={d}
              type="button"
              aria-label={label}
              aria-disabled={!!why}
              title={label}
              onClick={onClick}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded transition-app",
                why ? "cursor-not-allowed text-on-surface-variant/40" : DANGER.includes(d) ? "text-error hover:bg-error-container" : "text-primary hover:bg-primary-container",
              )}
            >
              {ICON[d]}
            </button>
          ) : (
            <Button key={d} variant={DANGER.includes(d) ? "danger" : d === "approve" ? "primary" : "secondary"} icon={ICON[d]} aria-disabled={!!why} aria-label={label} title={why ?? undefined} className={cn(why && "cursor-not-allowed opacity-40")} onClick={onClick}>
              {a[d]}
            </Button>
          );
        })}
        {viewHref && (
          <Button href={viewHref} variant="ghost" size="sm" icon={<Eye className="size-4" />}>
            {a.view}
          </Button>
        )}
      </div>
      {DECISIONS.map((d) => (
        <ConfirmWithReason
          key={d}
          open={open === d}
          onClose={() => setOpen(null)}
          danger={DANGER.includes(d)}
          title={f(a.titles[d], { organization: organization.name })}
          body={a.bodies[d]}
          reasonLabel={TRANSITIONS[d].reasonRequired ? a.reason : a.reasonOptional}
          reasonOptional={!TRANSITIONS[d].reasonRequired}
          confirmLabel={a[d]}
          confirmDisabled={d === "close" && typed.trim() !== organization.name}
          onConfirm={(reason) => run(d, reason)}
        >
          {d === "close" && (
            <Field label={f(a.confirmName, { organization: organization.name })} required error={typed.trim() && typed.trim() !== organization.name ? a.nameMismatch : undefined}>
              <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
            </Field>
          )}
        </ConfirmWithReason>
      ))}
    </>
  );
}
