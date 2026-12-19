"use client";

import { ChevronRight, PawPrint, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { prof } from "@/lib/i18n/messages/profiles";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { textIn, type BreedingProfile } from "@/lib/domain/profiles";

/** Profils d'élevage de l'organisation (4a.6) : activation et accès à la fiche de chacun. */
export function ProfilesView() {
  const { m, f, lang } = useT(prof);
  const { run } = useCommand();
  const data = useScopedData((db, s) =>
    db.profiles
      .filter((p) => p.organizationId === s.organizationId)
      .map((p) => ({ p, batches: db.batches.filter((b) => b.profileId === p.id && b.state !== "closed").length })),
  );
  if (!data) return <PageSkeleton />;

  const toggle = (p: BreedingProfile, enabled: boolean) =>
    run({ type: "breedingProfile.save", payload: { profileId: p.id, version: p.version, enabled, summary: "" } }, { success: enabled ? m.enabledDone : m.disabledDone });

  return (
    <div>
      <PageHeader title={m.title} description={m.lead} />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map(({ p, batches }) => (
          <li key={p.id}>
            <Card className="flex h-full flex-col p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded bg-tertiary-container text-on-tertiary-container">
                  <PawPrint className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif text-headline-sm">{textIn(p.name, lang)}</h2>
                  <p className="text-body-md text-on-surface-variant">
                    {m.species[p.species]} · {textIn(p.productionMode, lang)}
                  </p>
                </div>
                <span className="font-mono text-label-md text-on-surface-variant">{f(m.version, { n: p.version })}</span>
              </div>
              {!p.validated && (
                <div className="mt-4 flex gap-2 rounded bg-warning-container px-3 py-2 text-body-sm text-on-warning-container">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-semibold">{m.toValidate}.</span> {m.toValidateBody}
                  </span>
                </div>
              )}
              <p className="mt-4 flex-1 text-body-md text-on-surface-variant">
                {f(m.stats, { stages: p.stages.length, measures: p.measures.filter((x) => x.active).length, batches })}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
                <label className="flex items-center gap-3 text-label-lg font-semibold">
                  <Switch checked={p.enabled} onChange={(v) => void toggle(p, v)} label={`${m.enabled} · ${textIn(p.name, lang)}`} />
                  {p.enabled ? <StatusPill tone="success">{m.enabled}</StatusPill> : <span className="text-on-surface-variant">{m.disabled}</span>}
                </label>
                <Button href={`/proprietaire/profils/${p.id}`} variant="secondary" size="sm" icon={<ChevronRight className="size-4" />}>
                  {m.open}
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
