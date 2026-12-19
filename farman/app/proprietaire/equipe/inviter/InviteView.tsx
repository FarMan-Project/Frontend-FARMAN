"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common, errorText } from "@/lib/i18n/messages/common";
import { org } from "@/lib/i18n/messages/organization";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { todayISO } from "@/lib/format";

interface AgencyOption {
  id: string;
  name: string;
  type: "site" | "depot";
  /** Responsable en cours, s'il en a un autre que le membre réaffecté. */
  manager?: string;
}

export function InviteView() {
  const params = useSearchParams();
  const memberId = params.get("membre");
  const { m: o, f, lang } = useT(org);
  const data = useScopedData(
    (db, s) => {
      const today = todayISO();
      const current = (agencyId: string) => db.responsibilities.find((r) => r.agencyId === agencyId && r.validFrom <= today && (!r.validTo || r.validTo >= today)) ?? db.responsibilities.find((r) => r.agencyId === agencyId && !r.validTo);
      const nameOf = (userId: string) => (userId.startsWith("pending:") ? f(o.agencies.invited, { contact: db.invitations.find((i) => i.token === userId.slice(8))?.contact ?? "—" }) : (db.users.find((u) => u.id === userId)?.name ?? "—"));
      const agencies: AgencyOption[] = db.agencies
        .filter((a) => a.organizationId === s.organizationId && a.status === "active")
        .sort((a, b) => Number(b.isHeadquarter) - Number(a.isHeadquarter) || a.name.localeCompare(b.name, "fr"))
        .map((a) => {
          const r = current(a.id);
          return { id: a.id, name: a.name, type: a.agencyType, manager: r && r.userId !== memberId ? nameOf(r.userId) : undefined };
        });
      const led = memberId ? agencies.filter((a) => current(a.id)?.userId === memberId).map((a) => a.id) : [];
      return { agencies, led, member: memberId ? db.users.find((u) => u.id === memberId) : undefined };
    },
    [memberId, lang],
  );
  if (!data) return <PageSkeleton />;
  return <InviteForm key={memberId ?? "new"} agencies={data.agencies} led={data.led} member={data.member} />;
}

function InviteForm({ agencies, led, member }: { agencies: AgencyOption[]; led: string[]; member?: { id: string; name: string } }) {
  const { m, f } = useT(owner);
  const iv = m.invite;
  const c = useT(common).m;
  const o = useT(org).m;
  const { run, busy } = useCommand();
  const [contact, setContact] = useState("");
  const [validFrom, setValidFrom] = useState(todayISO());
  const [picked, setPicked] = useState<string[]>(led);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ title: string; link?: string } | null>(null);
  const reassign = !!member;
  const toggle = (id: string) => setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const submit = async () => {
    setErr(null);
    if (reassign) {
      // Une nomination par agence cochée, une fin de nomination par agence décochée (D11).
      const changes = [...picked.filter((id) => !led.includes(id)).map((id) => ({ agencyId: id, userId: member!.id })), ...led.filter((id) => !picked.includes(id)).map((id) => ({ agencyId: id, userId: null }))];
      for (const ch of changes) {
        const r = await run({ type: "responsibility.set", payload: { ...ch, validFrom } });
        if (!r.ok) return;
      }
      setDone({ title: iv.reassigned });
      return;
    }
    if (picked.length === 0) return setErr(iv.noScope);
    if (!contact.trim()) return setErr(c.states.required);
    const r = await run({ type: "member.invite", payload: { contact, role: "agency_manager", agencyIds: picked, validFrom } }, { silent: true });
    if (!r.ok) return setErr(errorText(c.errors, r.error));
    if (r.result?.message === "attached") setDone({ title: iv.attached });
    else setDone({ title: iv.invited, link: `${window.location.origin}/invitation/${r.result?.entityId}` });
  };

  if (done) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6">
          <CheckCircle2 className="size-8 text-success" />
          <h1 className="mt-4 font-serif text-headline-lg">{done.title}</h1>
          {done.link && (
            <div className="mt-4">
              <p className="text-body-lg">{iv.link}</p>
              <div className="mt-2 flex gap-2">
                <code className="flex-1 truncate rounded bg-surface-high px-3 py-2.5 font-mono text-body-sm">{done.link}</code>
                <Button variant="secondary" icon={<Copy className="size-4" />} onClick={() => void navigator.clipboard?.writeText(done.link!)}>
                  {m.team.copy}
                </Button>
              </div>
            </div>
          )}
          <Button href="/proprietaire/equipe" className="mt-6">
            {iv.back}
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Button href="/proprietaire/equipe" variant="ghost" size="sm" icon={<ArrowLeft className="size-4" />} className="mb-3">
        {iv.back}
      </Button>
      <PageHeader title={reassign ? f(iv.reassignTitle, { name: member!.name }) : iv.title} description={iv.lead} />
      <Card className="space-y-6 p-6">
        {!reassign && (
          <Field label={iv.contact} required hint={iv.contactHint}>
            <Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="nom@exemple.cm" />
          </Field>
        )}
        <Field label={iv.validFrom}>
          <Input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} className="sm:max-w-xs" />
        </Field>
        <fieldset>
          <legend className="text-label-md font-semibold">{iv.scope}</legend>
          <p className="mb-3 text-body-sm text-on-surface-variant">{iv.scopeHint}</p>
          <ul className="space-y-2">
            {agencies.map((a) => {
              const on = picked.includes(a.id);
              return (
                <li key={a.id}>
                  <label className={cn("flex cursor-pointer items-center gap-3 rounded-md border p-4 transition-app", on ? "border-primary bg-primary-container/30" : "border-outline-variant hover:border-outline")}>
                    <input type="checkbox" className="size-5 accent-[var(--c-primary)]" checked={on} onChange={() => toggle(a.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-headline-sm">{a.name}</span>
                      <span className="block text-body-sm text-on-surface-variant">
                        {o.agencies.types[a.type]} · {a.manager ? (on ? f(iv.replaces, { name: a.manager }) : a.manager) : o.agencies.noManager}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        {err && (
          <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container">
            {err}
          </p>
        )}
        <Button size="lg" full loading={busy} onClick={submit}>
          {reassign ? iv.submitReassign : iv.submit}
        </Button>
      </Card>
    </div>
  );
}
