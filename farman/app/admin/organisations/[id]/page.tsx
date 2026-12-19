"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Copy, EyeOff, History, PauseCircle, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmWithReason } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { DeniedState, PageSkeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { admin } from "@/lib/i18n/messages/account";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { useSession } from "@/lib/session";
import { call } from "@/lib/sync/engine";
import { formatDateTime, formatDate } from "@/lib/format";
import { OrganizationStatusPill } from "@/components/data/FarmStatusPill";

export default function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { m, f } = useT(admin);
  const d = m.detail;
  const c = useT(common).m;
  const { ctx } = useSession();
  const toast = useToast();
  const [modal, setModal] = useState<"suspend" | "reactivate" | null>(null);
  const data = useDb(
    (db) => {
      const organization = db.organizations.find((x) => x.id === id);
      if (!organization) return null;
      return {
        organization,
        history: db.organizationStatusChanges.filter((x) => x.organizationId === id).sort((a, b) => b.at.localeCompare(a.at)),
        users: db.users,
        invitation: db.invitations.find((i) => i.organizationId === id && i.role === "business_owner" && i.state === "pending"),
      };
    },
    [id],
  );
  if (data === undefined) return <PageSkeleton />;
  if (data === null) return <DeniedState homeHref="/admin/organisations" />;
  const { organization, history, users, invitation } = data;
  const link = invitation && typeof window !== "undefined" ? `${window.location.origin}/invitation/${invitation.token}` : "";

  const change = async (to: "active" | "suspended", reason: string) => {
    const r = await call(ctx, { type: "organization.setStatus", payload: { organizationId: organization.id, to, reason } });
    toast(r.status === "confirmed" ? { kind: "success", title: d.done } : { kind: "error", title: errorText(c.errors, r.message) });
  };

  const meta: [string, string][] = [
    [d.code, organization.code],
    [d.organisation, organization.organisation],
    [d.location, `${organization.city}, ${organization.country}`],
    [d.created, formatDate(organization.createdAt)],
    [d.owner, organization.ownerContact],
    [d.language, organization.language.toUpperCase()],
    [d.currency, organization.currency],
  ];

  return (
    <div>
      <Button href="/admin/organisations" variant="ghost" size="sm" icon={<ArrowLeft className="size-4" />} className="mb-3">
        {d.back}
      </Button>
      <PageHeader
        title={organization.name}
        eyebrow={<OrganizationStatusPill status={organization.status} />}
        actions={
          organization.status === "active" ? (
            <Button variant="danger" icon={<PauseCircle className="size-4" />} onClick={() => setModal("suspend")}>
              {d.suspend}
            </Button>
          ) : organization.status === "suspended" ? (
            <Button icon={<PlayCircle className="size-4" />} onClick={() => setModal("reactivate")}>
              {d.reactivate}
            </Button>
          ) : null
        }
      />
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
          <div className="flex items-start gap-3 rounded-md border border-dashed border-outline bg-surface-low p-5">
            <EyeOff className="mt-0.5 size-5 shrink-0 text-on-surface-variant" />
            <p className="text-body-lg text-on-surface-variant">{d.privacy}</p>
          </div>
          {organization.status === "pending_owner" && (
            <Card className="p-5">
              <p className="text-body-md text-on-surface-variant">{d.pendingNote}</p>
              {link && (
                <div className="mt-4">
                  <p className="text-label-md font-semibold">{d.invitation}</p>
                  <div className="mt-2 flex gap-2">
                    <code className="flex-1 truncate rounded bg-surface-high px-3 py-2.5 font-mono text-body-sm">{link}</code>
                    <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void navigator.clipboard?.writeText(link)}>
                      {m.create.copy}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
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
                      <OrganizationStatusPill status={h.from} /> → <OrganizationStatusPill status={h.to} />
                    </div>
                    <p className="mt-1.5 text-body-md">« {h.reason} »</p>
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
      <ConfirmWithReason
        open={modal === "suspend"}
        onClose={() => setModal(null)}
        danger
        title={f(d.suspendTitle, { organization: organization.name })}
        body={d.suspendBody}
        reasonLabel={d.reason}
        confirmLabel={d.suspend}
        onConfirm={(reason) => change("suspended", reason)}
      />
      <ConfirmWithReason
        open={modal === "reactivate"}
        onClose={() => setModal(null)}
        title={f(d.reactivateTitle, { organization: organization.name })}
        body={d.reactivateBody}
        reasonLabel={d.reason}
        confirmLabel={d.reactivate}
        onConfirm={(reason) => change("active", reason)}
      />
    </div>
  );
}
