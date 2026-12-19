"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Segmented, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useSession } from "@/lib/session";
import { useCommand } from "@/lib/services/useCommand";
import type { OrganizationSettings, Lang } from "@/lib/domain/types";

export default function SettingsPage() {
  const { m } = useT(owner);
  const s = m.settings;
  const c = useT(common).m;
  const { organization } = useSession();
  const { run, busy } = useCommand();
  const [v, setV] = useState<{ name: string; language: Lang; settings: OrganizationSettings } | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialise the form once the organization is loaded
    if (organization && !v) setV({ name: organization.name, language: organization.language, settings: { ...organization.settings } });
  }, [organization, v]);
  if (!organization || !v) return <PageSkeleton />;
  const num = (k: keyof OrganizationSettings) => (e: { target: { value: string } }) => setV({ ...v, settings: { ...v.settings, [k]: Number(e.target.value.replace(",", ".")) || 0 } });
  const suffix = (u: string) => <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-label-md text-on-surface-variant">{u}</span>;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={s.title} description={s.lead} />
      <div className="space-y-6">
        <Card>
          <CardHeader title={s.identity} />
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label={s.name} required className="sm:col-span-2">
              <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
            </Field>
            <Field label={s.code}>
              <Input value={organization.code} readOnly disabled className="font-mono" />
            </Field>
            <Field label={s.currency} hint={s.currencyHint}>
              <Input value="XAF (FCFA)" readOnly disabled />
            </Field>
            <Field label={s.language}>
              <Select value={v.language} onChange={(e) => setV({ ...v, language: e.target.value as Lang })}>
                <option value="fr">Français</option>
                <option value="en">English</option>
              </Select>
            </Field>
          </div>
        </Card>
        <Card>
          <CardHeader title={s.thresholds} />
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <Field label={s.loss} hint={s.lossHint}>
              <div className="relative">
                <Input inputMode="decimal" value={String(v.settings.lossThresholdPct)} onChange={num("lossThresholdPct")} />
                {suffix("%")}
              </div>
            </Field>
            <Field label={s.mortality}>
              <div className="relative">
                <Input inputMode="decimal" value={String(v.settings.mortalityAlertPct)} onChange={num("mortalityAlertPct")} />
                {suffix("%")}
              </div>
            </Field>
            <Field label={s.late}>
              <div className="relative">
                <Input inputMode="numeric" value={String(v.settings.lateEntryDays)} onChange={num("lateEntryDays")} />
                {suffix(s.daysUnit)}
              </div>
            </Field>
            <Field label={s.retro}>
              <div className="relative">
                <Input inputMode="numeric" value={String(v.settings.retroWindowDays)} onChange={num("retroWindowDays")} />
                {suffix(s.daysUnit)}
              </div>
            </Field>
            <div className="sm:col-span-2">
              <p className="mb-2 text-label-md font-semibold">{s.eggs}</p>
              <Segmented
                label={s.eggs}
                value={v.settings.downgradedEggsPolicy}
                onChange={(x) => setV({ ...v, settings: { ...v.settings, downgradedEggsPolicy: x } })}
                options={[
                  { value: "output_class", label: s.eggsOutput },
                  { value: "internal_use", label: s.eggsInternal },
                ]}
              />
            </div>
          </div>
        </Card>
        <Button size="lg" loading={busy} onClick={() => run({ type: "organization.settings", payload: v }, { success: s.saved })}>
          {c.actions.save}
        </Button>
      </div>
    </div>
  );
}
