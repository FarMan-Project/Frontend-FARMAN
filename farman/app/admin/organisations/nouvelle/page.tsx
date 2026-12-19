"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Copy, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useSession } from "@/lib/session";
import { call, OfflineError } from "@/lib/sync/engine";
import { getDb } from "@/lib/mock/db";
import { uid } from "@/lib/mock/util";
import type { Lang } from "@/lib/domain/types";

export default function NewOrganizationPage() {
  const { m, f } = useT(admin);
  const t = m.create;
  const c = useT(common).m;
  const { ctx } = useSession();
  const toast = useToast();
  const requestId = useRef(uid("req"));
  const empty = { name: "", organisation: "", country: "Cameroun", city: "", language: "fr" as Lang, ownerContact: "", simulateInviteFailure: false };
  const [v, setV] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<{ organizationId: string; code: string; link?: string } | null>(null);

  const submit = async () => {
    if (!v.name.trim() || !v.ownerContact.trim()) return setErr(t.errors.required);
    setErr(null);
    setBusy(true);
    try {
      // A double submit reuses requestId: the server provisions the organization only once (R2).
      const r = await call(ctx, { type: "organization.provision", payload: { requestId: requestId.current, ...v } });
      if (r.status !== "confirmed") return setErr(errorText(c.errors, r.message));
      const organization = getDb().organizations.find((x) => x.id === r.entityId)!;
      const token = r.message && r.message.startsWith("inv-") ? r.message : undefined;
      setResult({ organizationId: organization.id, code: organization.code, link: token ? `${window.location.origin}/invitation/${token}` : undefined });
    } catch (e) {
      setErr(e instanceof OfflineError ? c.errors.offline : c.errors.generic);
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6">
          <CheckCircle2 className="size-8 text-success" />
          <h1 className="mt-4 font-serif text-headline-lg">{f(t.created, { code: result.code })}</h1>
          {result.link ? (
            <div className="mt-4">
              <p className="text-body-lg">{t.invited}</p>
              <div className="mt-3 flex gap-2">
                <code className="flex-1 truncate rounded bg-surface-high px-3 py-2.5 font-mono text-body-sm">{result.link}</code>
                <Button
                  variant="secondary"
                  icon={<Copy className="size-4" />}
                  onClick={() => {
                    void navigator.clipboard?.writeText(result.link!);
                    toast({ kind: "success", title: t.copied });
                  }}
                >
                  {t.copy}
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-4 flex items-start gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" /> {t.failed}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={`/admin/organisations/${result.organizationId}`}>{t.openOrganization}</Button>
            <Button
              variant="secondary"
              onClick={() => {
                requestId.current = uid("req");
                setV(empty);
                setResult(null);
              }}
            >
              {t.another}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={t.title} description={t.lead} />
      <Card className="space-y-5 p-6">
        <Field label={t.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <Field label={t.organisation}>
          <Input value={v.organisation} onChange={(e) => setV({ ...v, organisation: e.target.value })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.country}>
            <Select value={v.country} onChange={(e) => setV({ ...v, country: e.target.value })}>
              {["Cameroun", "Gabon", "Tchad", "Congo"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </Field>
          <Field label={t.city}>
            <Input value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} />
          </Field>
          <Field label={t.currency}>
            <Input value="XAF" disabled readOnly />
          </Field>
          <Field label={t.language}>
            <Select value={v.language} onChange={(e) => setV({ ...v, language: e.target.value as Lang })}>
              <option value="fr">Français</option>
              <option value="en">English</option>
            </Select>
          </Field>
        </div>
        <Field label={t.owner} required hint={t.ownerHint}>
          <Input value={v.ownerContact} onChange={(e) => setV({ ...v, ownerContact: e.target.value })} />
        </Field>
        <Checkbox label={t.simulate} checked={v.simulateInviteFailure} onChange={(x) => setV({ ...v, simulateInviteFailure: x })} />
        {err && (
          <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container">
            {err}
          </p>
        )}
        <Button size="lg" full loading={busy} onClick={submit}>
          {t.submit}
        </Button>
      </Card>
    </div>
  );
}
