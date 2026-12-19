"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, MailPlus, UserMinus, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { ConfirmWithReason } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { supervisorsOfPen } from "@/lib/mock/alerts";
import { formatDate, todayISO } from "@/lib/format";

export default function TeamPage() {
  const { m, f } = useT(owner);
  const t = m.team;
  const c = useT(common).m;
  const router = useRouter();
  const toast = useToast();
  const { run } = useCommand();
  const [deactivate, setDeactivate] = useState<{ id: string; name: string } | null>(null);
  const [whoPen, setWhoPen] = useState("");
  const [whoDate, setWhoDate] = useState(todayISO());
  const data = useOrganizationData((db, s) => {
    const members = db.memberships
      .filter((x) => x.organizationId === s.organizationId)
      .map((mb) => {
        const user = db.users.find((u) => u.id === mb.userId)!;
        const today = todayISO();
        const asg = db.assignments.filter((a) => a.userId === mb.userId && a.organizationId === s.organizationId && a.validFrom <= today && (!a.validTo || a.validTo >= today));
        const chips = asg.map((a) => (a.lineId ? `${db.lines.find((l) => l.id === a.lineId)?.name} · ${t.wholeLine}` : db.pens.find((p) => p.id === a.penId)?.name ?? ""));
        return { mb, user, chips };
      })
      .sort((a, b) => Number(b.mb.active) - Number(a.mb.active) || a.mb.role.localeCompare(b.mb.role));
    const invitations = db.invitations.filter((i) => i.organizationId === s.organizationId && i.state === "pending");
    const pens = db.pens.filter((p) => p.organizationId === s.organizationId);
    const who = whoPen ? supervisorsOfPen(db, whoPen, whoDate).map((id) => db.users.find((u) => u.id === id)?.name ?? (id.startsWith("pending:") ? `${id.slice(8)} (invitation)` : id)) : [];
    return { members, invitations, pens, who, me: s.userId };
  }, [whoPen, whoDate]);
  if (!data) return <PageSkeleton />;
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div>
      <PageHeader
        title={t.title}
        description={t.lead}
        actions={
          <Button href="/proprietaire/equipe/inviter" icon={<MailPlus className="size-4" />}>
            {t.invite}
          </Button>
        }
      />
      <ResponsiveTable
        rows={data.members}
        rowKey={(r) => r.mb.id}
        mobileTitle={(r) => r.user.name}
        columns={[
          {
            key: "name",
            header: t.member,
            mobileHidden: true,
            cell: (r) => (
              <span>
                <span className="block font-semibold">
                  {r.user.name} {r.user.id === data.me && <span className="font-normal text-on-surface-variant">({t.you})</span>}
                </span>
                <span className="block font-mono text-body-sm text-on-surface-variant">{r.user.email}</span>
              </span>
            ),
          },
          { key: "role", header: t.role, cell: (r) => c.roles[r.mb.role] },
          {
            key: "asg",
            header: t.assignments,
            cell: (r) =>
              r.mb.role === "business_owner" ? (
                <span className="text-on-surface-variant">—</span>
              ) : r.chips.length === 0 ? (
                <span className="text-on-surface-variant">{t.none}</span>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {r.chips.map((x) => (
                    <span key={x} className="rounded bg-secondary-container px-2 py-0.5 text-label-sm text-on-secondary-container">
                      {x}
                    </span>
                  ))}
                </div>
              ),
          },
          { key: "since", header: t.since, cell: (r) => <span className="font-mono">{formatDate(r.mb.since)}</span> },
          { key: "status", header: t.status, cell: (r) => (r.mb.active ? <StatusPill tone="success">{t.active}</StatusPill> : <StatusPill tone="neutral">{t.inactive}</StatusPill>) },
          {
            key: "actions",
            header: "",
            cell: (r) =>
              r.mb.active && r.mb.role === "agency_manager" ? (
                <div className="flex justify-end gap-1">
                  <Button size="sm" variant="ghost" icon={<UserRoundCog className="size-4" />} onClick={() => router.push(`/proprietaire/equipe/inviter?membre=${r.user.id}`)}>
                    {t.reassign}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-error" icon={<UserMinus className="size-4" />} onClick={() => setDeactivate({ id: r.mb.id, name: r.user.name })}>
                    {t.deactivate}
                  </Button>
                </div>
              ) : null,
          },
        ]}
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title={t.invitations} />
          {data.invitations.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{t.noInvitations}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.invitations.map((i) => (
                <li key={i.token} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <span>
                    <span className="block font-semibold">{i.contact}</span>
                    <span className="block text-body-sm text-on-surface-variant">
                      {c.roles[i.role]} · {formatDate(i.createdAt)}
                    </span>
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Copy className="size-4" />}
                    onClick={() => {
                      void navigator.clipboard?.writeText(`${origin}/invitation/${i.token}`);
                      toast({ kind: "success", title: t.copied, body: `/invitation/${i.token}` });
                    }}
                  >
                    {t.copy}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title={t.who} description={t.whoHint} />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label={m.lots.pen}>
              <Select value={whoPen} onChange={(e) => setWhoPen(e.target.value)}>
                <option value="">—</option>
                {data.pens.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t.date}>
              <Input type="date" value={whoDate} onChange={(e) => setWhoDate(e.target.value)} />
            </Field>
            {whoPen && (
              <div className="sm:col-span-2">
                {data.who.length === 0 ? (
                  <p className="text-body-md text-on-surface-variant">{t.nobody}</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {data.who.map((n) => (
                      <li key={n} className="rounded-full bg-primary-container px-3 py-1 text-label-md font-semibold text-on-primary-container">
                        {n}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>
      <ConfirmWithReason
        open={!!deactivate}
        onClose={() => setDeactivate(null)}
        danger
        title={deactivate ? f(t.deactivateTitle, { name: deactivate.name }) : ""}
        body={t.deactivateBody}
        reasonLabel={t.reason}
        confirmLabel={t.deactivate}
        onConfirm={async (reason) => {
          await run({ type: "member.deactivate", payload: { membershipId: deactivate!.id, reason } }, { success: t.deactivated });
        }}
      />
    </div>
  );
}
