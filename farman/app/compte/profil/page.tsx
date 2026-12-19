"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { useLang, useT } from "@/lib/i18n/provider";
import { account } from "@/lib/i18n/messages/account";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { scopePenIds } from "@/lib/mock/server";
import { useSession } from "@/lib/session";
import { call, OfflineError } from "@/lib/sync/engine";
import { formatDate } from "@/lib/format";
import type { Lang } from "@/lib/domain/types";
import { findPen } from "@/lib/domain/spaces";

export default function ProfilePage() {
  const { m, f } = useT(account);
  const p = m.profile;
  const c = useT(common).m;
  const { user, role, ctx } = useSession();
  const { setLang } = useLang();
  const toast = useToast();
  const [v, setV] = useState({ name: "", email: "", phone: "", language: "fr" as Lang });
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialise the form from the loaded user
    if (user) setV({ name: user.name, email: user.email, phone: user.phone, language: user.language });
  }, [user]);

  const organizations = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === user?.id)
        .map((x) => ({ m: x, f: db.organizations.find((ff) => ff.id === x.organizationId)! }))
        .filter((x) => x.f),
    [user?.id],
  );
  const pens = useDb((db) => (role === "agency_manager" && ctx.userId && ctx.organizationId ? scopePenIds(db, ctx.userId, ctx.organizationId).map((id) => findPen(db, id)!.name) : []), [role, ctx]);

  if (!user) return null;

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await call(ctx, { type: "profile.update", payload: v });
      if (r.status !== "confirmed") setErr((p.errors as Record<string, string>)[r.message ?? ""] ?? errorText(c.errors, r.message));
      else {
        setLang(v.language);
        toast({ kind: "success", title: p.saved });
      }
    } catch (e) {
      setErr(e instanceof OfflineError ? c.errors.offline : c.errors.generic);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  };

  const rights = role === "business_owner" ? Object.values(p.ownerRights) : role === "agency_manager" ? Object.values(p.supervisorRights) : [p.platformRights];

  return (
    <div>
      <PageHeader title={p.title} description={p.lead} />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader title={p.info} />
          <div className="space-y-5 p-5">
            <div className="flex items-center gap-4">
              <span className="flex size-16 items-center justify-center rounded-full bg-terracotta font-mono text-headline-sm font-bold text-white">
                {user.name
                  .split(/\s+/)
                  .map((x) => x[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <p className="font-serif text-headline-sm">{user.name}</p>
                {role && <p className="text-body-md text-on-surface-variant">{c.roles[role]}</p>}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={p.name} required>
                <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
              </Field>
              <Field label={p.phone}>
                <Input type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
              </Field>
              <Field label={p.email} required>
                <Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
              </Field>
              <Field label={p.language}>
                <Select value={v.language} onChange={(e) => setV({ ...v, language: e.target.value as Lang })}>
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </Select>
              </Field>
            </div>
            {err && (
              <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container">
                {err}
              </p>
            )}
            <Button loading={busy} onClick={() => (v.email.trim().toLowerCase() !== user.email.toLowerCase() ? setConfirm(true) : save())}>
              {p.save}
            </Button>
          </div>
        </Card>
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader title={p.rights} description={p.rightsHint} />
            <ul className="space-y-3 p-5">
              {rights.map((r) => (
                <li key={r} className="flex items-start gap-2 text-body-md">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" /> {r}
                </li>
              ))}
              {pens && pens.length > 0 && (
                <li className="pt-2">
                  <p className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{p.pens}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {pens.map((n) => (
                      <span key={n} className="rounded-full bg-secondary-container px-2.5 py-1 text-label-sm font-semibold text-on-secondary-container">
                        {n}
                      </span>
                    ))}
                  </div>
                </li>
              )}
            </ul>
          </Card>
          {organizations && organizations.length > 0 && (
            <Card>
              <CardHeader title={p.organizations} />
              <table className="w-full text-left text-body-md">
                <thead className="bg-surface-low text-label-sm uppercase tracking-wider text-on-surface-variant">
                  <tr>
                    <th className="px-5 py-2.5">{p.organization}</th>
                    <th className="px-5 py-2.5">{p.role}</th>
                    <th className="px-5 py-2.5">{p.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {organizations.map(({ m: mb, f: organization }) => (
                    <tr key={mb.id} className="border-t border-outline-variant">
                      <td className="px-5 py-3">
                        <span className="font-semibold">{organization.name}</span>
                        <span className="block text-body-sm text-on-surface-variant">
                          {p.since} {formatDate(mb.since)}
                        </span>
                      </td>
                      <td className="px-5 py-3">{c.roles[mb.role]}</td>
                      <td className="px-5 py-3">
                        {!mb.active ? <StatusPill tone="neutral">—</StatusPill> : organization.status === "active" ? <StatusPill tone="success">{c.organizationStatus.active}</StatusPill> : <StatusPill tone="warning">{c.organizationStatus[organization.status]}</StatusPill>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      </div>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={p.emailConfirmTitle}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {c.actions.cancel}
            </Button>
            <Button icon={<CheckCircle2 className="size-4" />} loading={busy} onClick={save}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{f(p.emailConfirmBody, { email: v.email })}</p>
      </Modal>
    </div>
  );
}
