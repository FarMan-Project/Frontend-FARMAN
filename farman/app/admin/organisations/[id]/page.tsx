"use client";

import { useParams } from "next/navigation";
import { ArrowLeft, Building2, EyeOff, History, ShieldQuestion, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { DeniedState, PageSkeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { useDb } from "@/lib/mock/db";
import { formatDateTime, formatDate } from "@/lib/format";
import { DEFAULT_ACTIVITY_TYPES, activityTypeLabel } from "@/lib/domain/activityTypes";
import { OrganizationStatusPill } from "@/components/data/OrganizationStatusPill";
import { OrganizationActions } from "@/components/admin/OrganizationActions";

/** Fiche d'organisation (PLAN-V2.md, 2.6) : métadonnées, agences et décisions, jamais de données d'élevage. */
export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { m, lang } = useT(admin);
  const d = m.detail;
  const data = useDb(
    (db) => {
      const organization = db.organizations.find((x) => x.id === id);
      if (!organization) return null;
      return {
        organization,
        agencies: db.agencies.filter((a) => a.organizationId === id).sort((a, b) => Number(b.isHeadquarter) - Number(a.isHeadquarter) || a.code.localeCompare(b.code)),
        history: db.organizationStatusChanges.filter((x) => x.organizationId === id).sort((a, b) => b.at.localeCompare(a.at)),
        users: db.users,
      };
    },
    [id],
  );
  if (data === undefined) return <PageSkeleton />;
  if (data === null) return <DeniedState homeHref="/admin/organisations" />;
  const { organization, agencies, history, users } = data;
  const activity = DEFAULT_ACTIVITY_TYPES.find((t) => t.code === organization.activityTypeCode);

  const meta: [string, string][] = [
    [d.code, organization.code],
    [d.longName, organization.longName],
    [d.activity, activity ? activityTypeLabel(activity, lang) : organization.activityTypeCode],
    [d.location, `${organization.city}, ${organization.country}`],
    [d.created, formatDate(organization.createdAt)],
    [d.owner, organization.ownerContact],
    [d.language, organization.language.toUpperCase()],
    [d.currency, organization.currency],
    [d.service, organization.service],
  ];

  return (
    <div>
      <Button href="/admin/organisations" variant="ghost" size="sm" icon={<ArrowLeft className="size-4" />} className="mb-3">
        {d.back}
      </Button>
      <PageHeader title={organization.name} eyebrow={<OrganizationStatusPill status={organization.status} />} />
      <div className="mb-6">
        <OrganizationActions organization={organization} />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader title={d.metadata} />
            <dl className="grid gap-x-6 gap-y-4 p-5 sm:grid-cols-2">
              {meta.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{k}</dt>
                  <dd className="mt-0.5 font-mono text-body-lg">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card>
            <CardHeader title={d.agencies} />
            <ul className="divide-y divide-outline-variant">
              {agencies.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded bg-tertiary-container text-on-tertiary-container">
                    {a.agencyType === "depot" ? <Warehouse className="size-5" /> : <Building2 className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{a.name}</span>
                    <span className="block font-mono text-body-sm text-on-surface-variant">
                      {a.code} · {a.city} · {d.agencyTypes[a.agencyType]}
                    </span>
                  </span>
                  {a.isHeadquarter && <StatusPill tone="info">{d.headquarter}</StatusPill>}
                  {a.status !== "active" && <StatusPill tone="neutral">{d.inactive}</StatusPill>}
                </li>
              ))}
            </ul>
          </Card>
          <div className="flex items-start gap-3 rounded-md border border-dashed border-outline bg-surface-low p-5">
            <ShieldQuestion className="mt-0.5 size-5 shrink-0 text-on-surface-variant" />
            <p className="text-body-lg text-on-surface-variant">
              <span className="font-semibold text-on-surface">{d.compliance} · </span>
              {d.complianceSoon}
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-md border border-dashed border-outline bg-surface-low p-5">
            <EyeOff className="mt-0.5 size-5 shrink-0 text-on-surface-variant" />
            <p className="text-body-lg text-on-surface-variant">{d.privacy}</p>
          </div>
        </div>
        <Card className="lg:col-span-5">
          <CardHeader title={d.history} />
          {history.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{d.noHistory}</p>
          ) : (
            <ol className="relative space-y-5 p-5">
              {history.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <History className="mt-1 size-4 shrink-0 text-on-surface-variant" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{d.historyActions[h.action]}</span>
                      {h.from && (
                        <>
                          <OrganizationStatusPill status={h.from} /> →
                        </>
                      )}
                      <OrganizationStatusPill status={h.to} />
                    </div>
                    {h.reason && <p className="mt-1.5 text-body-md">« {h.reason} »</p>}
                    <p className="mt-1 font-mono text-body-sm text-on-surface-variant">
                      {formatDateTime(h.at)} · {users.find((u) => u.id === h.by)?.name}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
