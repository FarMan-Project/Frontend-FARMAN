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
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { todayISO } from "@/lib/format";

export function InviteView() {
  const { m, f } = useT(owner);
  const iv = m.invite;
  const c = useT(common).m;
  const params = useSearchParams();
  const memberId = params.get("membre");
  const { run, busy } = useCommand();
  const [contact, setContact] = useState("");
  const [validFrom, setValidFrom] = useState(todayISO());
  const [lines, setLines] = useState<string[]>([]);
  const [pens, setPens] = useState<string[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ title: string; link?: string } | null>(null);
  const data = useOrganizationData((db, s) => ({
    lines: db.lines.filter((l) => l.organizationId === s.organizationId && !l.archived).map((l) => ({ ...l, pens: db.pens.filter((p) => p.lineId === l.id) })),
    member: memberId ? db.users.find((u) => u.id === memberId) : undefined,
  }), [memberId]);
  if (!data) return <PageSkeleton />;
  const reassign = !!data.member;

  const toggle = (arr: string[], set: (v: string[]) => void, id: string) => set(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  const submit = async () => {
    setErr(null);
    if (lines.length + pens.length === 0) return setErr(iv.noScope);
    const penIds = pens.filter((p) => !data.lines.some((l) => lines.includes(l.id) && l.pens.some((pp) => pp.id === p)));
    if (reassign) {
      const r = await run({ type: "assignment.set", payload: { userId: data.member!.id, penIds, lineIds: lines, validFrom } }, { success: iv.reassigned });
      if (r.ok) setDone({ title: iv.reassigned });
      return;
    }
    if (!contact.trim()) return setErr(c.states.required);
    const r = await run({ type: "member.invite", payload: { contact, role: "agency_manager", penIds, lineIds: lines, validFrom } });
    if (!r.ok) return setErr(r.error === "already_member" ? c.errors.already_member : c.errors.generic);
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
      <PageHeader title={reassign ? f(iv.reassignTitle, { name: data.member!.name }) : iv.title} description={iv.lead} />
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
          <div className="space-y-3">
            {data.lines.map((l) => {
              const whole = lines.includes(l.id);
              return (
                <div key={l.id} className={cn("rounded-md border p-4 transition-app", whole ? "border-primary bg-primary-container/30" : "border-outline-variant")}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <input type="checkbox" className="size-5 accent-[var(--c-primary)]" checked={whole} onChange={() => toggle(lines, setLines, l.id)} />
                    <span className="font-serif text-headline-sm">{l.name}</span>
                    <span className="ml-auto text-label-sm text-on-surface-variant">
                      {iv.wholeLine} · {c.vocation[l.vocation]}
                    </span>
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2 pl-8">
                    {l.pens.map((p) => {
                      const on = whole || pens.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={whole}
                          aria-pressed={on}
                          onClick={() => toggle(pens, setPens, p.id)}
                          className={cn("inline-flex h-10 items-center rounded-full border px-4 text-label-md font-semibold transition-app disabled:opacity-70", on ? "border-primary bg-primary text-on-primary" : "border-outline-variant hover:border-outline")}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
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
