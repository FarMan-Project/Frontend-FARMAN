"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleX, History, Hourglass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { common, errorText } from "@/lib/i18n/messages/common";
import { landingFor, statusLanding, useSession } from "@/lib/session";
import { useDb } from "@/lib/mock/db";
import { call } from "@/lib/sync/engine";
import { formatDate, formatDateTime } from "@/lib/format";
import { DEFAULT_ACTIVITY_TYPES, activityTypeLabel } from "@/lib/domain/activityTypes";
import { CITIES, REGIONS, citiesOfRegion, type RegionCode } from "@/lib/geo/localities";
import type { Organization } from "@/lib/domain/types";

/**
 * Demande d'organisation (PLAN-V2.md, 2.1 et 2.3), sur le modèle de /acces-suspendu :
 * en attente, le business owner suit l'examen ; après un refus, il lit le motif, corrige et soumet à nouveau.
 */
export default function RequestPage() {
  const { m, f, lang } = useT(auth);
  const r = m.request;
  const { ready, session, organization, logout } = useSession();
  const router = useRouter();
  const data = useDb(
    (db) => ({
      history: db.organizationStatusChanges.filter((x) => x.organizationId === organization?.id).sort((a, b) => b.at.localeCompare(a.at)),
      multi: db.memberships.filter((x) => x.userId === session?.userId && x.active).length > 1,
      hasSpaces: db.spaces.some((x) => x.organizationId === organization?.id),
    }),
    [organization?.id, session?.userId],
  );

  // Dès que la plateforme décide, l'écran suit : validation → l'application (premier pas : les espaces).
  useEffect(() => {
    if (!ready) return;
    if (!session) return void router.replace("/connexion?next=/demande");
    if (!organization) return void router.replace("/organisation");
    const target = statusLanding(organization.status);
    if (target === "/demande") return;
    router.replace(target ?? (data && !data.hasSpaces ? "/proprietaire/espaces?bienvenue=1" : landingFor(session.userId, organization.id)));
  }, [ready, session, organization, data, router]);

  if (!ready || !organization || !data || statusLanding(organization.status) !== "/demande") return <Skeleton className="h-80" />;
  const rejected = organization.status === "rejected";
  const lastReject = data.history.find((h) => h.action === "reject");
  const submitted = data.history.find((h) => h.action === "submit" || h.action === "resubmit");

  return (
    <div>
      <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${rejected ? "bg-warning-container text-on-warning-container" : "bg-tertiary-container text-on-tertiary-container"}`}>
        {rejected ? <CircleX className="size-8" /> : <Hourglass className="size-8" />}
      </span>
      <div className="text-center">
        <h1 className="mt-6 font-serif text-[2.2rem] font-bold leading-tight">{rejected ? r.rejectedTitle : r.pendingTitle}</h1>
        <p className="mt-2 font-mono text-body-md text-on-surface-variant">
          {organization.name} · {organization.code}
        </p>
        <p className="mt-4 text-body-lg text-on-surface-variant">{rejected ? r.rejectedLead : r.pendingLead}</p>
        {!rejected && submitted && <p className="mt-2 text-body-md text-on-surface-variant">{f(r.submittedOn, { date: formatDate(submitted.at) })}</p>}
      </div>

      {rejected && lastReject && (
        <p className="mt-6 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <span className="font-semibold">{r.reason} · </span>« {lastReject.reason} »
        </p>
      )}
      {rejected && <ResubmitForm organization={organization} lang={lang} />}

      <section className="mt-8">
        <h2 className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{r.history}</h2>
        <ol className="mt-3 space-y-3">
          {data.history.map((h) => (
            <li key={h.id} className="flex gap-3 text-body-md">
              <History className="mt-0.5 size-4 shrink-0 text-on-surface-variant" />
              <span>
                <span className="font-semibold">{r.steps[h.action]}</span>
                <span className="font-mono text-body-sm text-on-surface-variant"> · {formatDateTime(h.at)}</span>
                {h.reason && <span className="block text-on-surface-variant">« {h.reason} »</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button href="/contact" variant="secondary">
          {r.contact}
        </Button>
        {data.multi && (
          <Button href="/organisation" variant="secondary">
            {r.other}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            logout();
            router.push("/connexion");
          }}
        >
          {r.logout}
        </Button>
      </div>
    </div>
  );
}

/** Formulaire de nouvelle soumission, prérempli avec la demande refusée. */
function ResubmitForm({ organization, lang }: { organization: Organization; lang: "fr" | "en" }) {
  const reg = useT(auth).m.register;
  const r = useT(auth).m.request;
  const c = useT(common).m;
  const { ctx } = useSession();
  const toast = useToast();
  const city = CITIES.find((x) => x.id === organization.cityId);
  const [v, setV] = useState({
    organizationName: organization.name,
    longName: organization.longName === organization.name ? "" : organization.longName,
    activityTypeCode: organization.activityTypeCode,
    region: city?.regionCode ?? "",
    cityId: city?.id ?? "",
    note: "",
  });
  const [busy, setBusy] = useState(false);
  const missing = !v.organizationName.trim() || !v.activityTypeCode || !v.cityId;

  const submit = async () => {
    if (missing) return;
    setBusy(true);
    try {
      const res = await call(ctx, { type: "organization.resubmit", payload: { organizationName: v.organizationName, longName: v.longName, activityTypeCode: v.activityTypeCode, cityId: v.cityId, note: v.note } });
      toast(res.status === "confirmed" ? { kind: "success", title: r.resubmitted } : { kind: "error", title: errorText(c.errors, res.message) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-5 rounded-md border border-outline-variant bg-surface-lowest p-5">
      <Field label={reg.organizationName} required error={!v.organizationName.trim() ? reg.errors.organizationName : undefined}>
        <Input value={v.organizationName} onChange={(e) => setV({ ...v, organizationName: e.target.value })} />
      </Field>
      <Field label={reg.longName} hint={reg.longNameHint}>
        <Input value={v.longName} onChange={(e) => setV({ ...v, longName: e.target.value })} />
      </Field>
      <Field label={reg.activity} required>
        <Select value={v.activityTypeCode} onChange={(e) => setV({ ...v, activityTypeCode: e.target.value })}>
          {DEFAULT_ACTIVITY_TYPES.filter((t) => !t.archived).map((t) => (
            <option key={t.code} value={t.code}>
              {activityTypeLabel(t, lang)}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={reg.region} required>
          <Select value={v.region} onChange={(e) => setV({ ...v, region: e.target.value, cityId: "" })}>
            <option value="">{reg.choose}</option>
            {REGIONS.map((g) => (
              <option key={g.code} value={g.code}>
                {g.name[lang]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={reg.city} required error={v.region && !v.cityId ? reg.errors.city : undefined}>
          <Select value={v.cityId} onChange={(e) => setV({ ...v, cityId: e.target.value })} disabled={!v.region}>
            <option value="">{v.region ? reg.choose : reg.cityFirst}</option>
            {v.region &&
              citiesOfRegion(v.region as RegionCode).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </Select>
        </Field>
      </div>
      <Field label={r.note}>
        <Textarea value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} />
      </Field>
      <Button size="lg" full loading={busy} disabled={missing} onClick={submit}>
        {r.resubmit}
      </Button>
    </div>
  );
}
