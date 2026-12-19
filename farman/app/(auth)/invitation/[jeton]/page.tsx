"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Building2, CheckCircle2, MailWarning, UserRoundCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, PasswordInput } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { common } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { call } from "@/lib/sync/engine";
import { useSession } from "@/lib/session";

export default function InvitationPage() {
  const { jeton } = useParams<{ jeton: string }>();
  const { m } = useT(auth);
  const i = m.invite;
  const c = useT(common).m;
  const { loginAs } = useSession();
  const router = useRouter();
  const data = useDb(
    (db) => {
      const inv = db.invitations.find((x) => x.token === jeton);
      if (!inv) return { inv: null };
      const organization = db.organizations.find((f) => f.id === inv.organizationId)!;
      const existing = db.users.find((u) => u.email.toLowerCase() === inv.contact || u.phone === inv.contact);
      return { inv, organization, existing };
    },
    [jeton],
  );
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState(false);

  if (!data) return <Skeleton className="h-96" />;
  const state = !data.inv ? "invalid" : data.inv.state === "expired" ? "expired" : data.inv.state === "used" ? "used" : "pending";
  if (declined || state !== "pending") {
    return (
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface-high">
          <MailWarning className="size-6 text-on-surface-variant" />
        </span>
        <h1 className="mt-5 font-serif text-headline-lg">{i.title}</h1>
        <p className="mt-3 text-body-lg text-on-surface-variant">{declined ? i.declined : i[state as "invalid" | "expired" | "used"]}</p>
        <Button href="/connexion" variant="secondary" className="mt-6">
          {i.goLogin}
        </Button>
      </div>
    );
  }
  const { inv, organization, existing } = data as { inv: NonNullable<typeof data.inv>; organization: NonNullable<typeof data.organization>; existing?: typeof data.existing };

  const accept = async () => {
    setErr(null);
    if (!existing) {
      if (name.trim().length < 2) return setErr(m.register.errors.name);
      if (pw.length < 8) return setErr(m.register.errors.password);
      if (pw !== pw2) return setErr(i.mismatch);
    }
    setBusy(true);
    const r = await call({ userId: null, organizationId: null }, { type: "invitation.accept", payload: { token: inv.token, name, password: pw } }).catch(() => ({ status: "rejected" as const, message: "offline", entityId: undefined }));
    setBusy(false);
    if (r.status !== "confirmed") return setErr(r.message === "already_member" ? i.member : (c.errors as Record<string, string>)[r.message ?? ""] ?? c.errors.generic);
    if (existing) return router.push("/connexion");
    router.push(loginAs(r.message!));
  };

  return (
    <div>
      <h1 className="font-serif text-[2.4rem] font-bold leading-tight">{i.title}</h1>
      <p className="mt-2 text-body-lg text-on-surface-variant">{i.lead}</p>
      <div className="mt-6 grid gap-3 rounded-md border border-outline-variant bg-surface-lowest p-5 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Building2 className="mt-0.5 size-5 text-terracotta" />
          <div>
            <p className="text-label-sm text-on-surface-variant">{i.organization}</p>
            <p className="font-serif text-headline-sm">{organization.name}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <UserRoundCheck className="mt-0.5 size-5 text-terracotta" />
          <div>
            <p className="text-label-sm text-on-surface-variant">{i.role}</p>
            <p className="font-serif text-headline-sm">{c.roles[inv.role]}</p>
          </div>
        </div>
        <p className="font-mono text-body-sm text-on-surface-variant sm:col-span-2">
          {i.contact} {inv.contact}
        </p>
      </div>
      <div className="mt-6 space-y-5">
        {existing ? (
          <p className="flex items-start gap-2 rounded-md bg-primary-container px-4 py-3 text-body-md text-on-primary-container">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {i.existing}
          </p>
        ) : (
          <>
            <Field label={i.name} required>
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </Field>
            <Field label={i.password} required hint={m.register.passwordHint}>
              <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
            </Field>
            <Field label={i.confirm} required>
              <PasswordInput value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
            </Field>
          </>
        )}
        {err && (
          <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md font-semibold text-on-error-container">
            {err}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            size="lg"
            onClick={async () => {
              await call({ userId: null, organizationId: null }, { type: "invitation.decline", payload: { token: inv.token } }).catch(() => null);
              setDeclined(true);
            }}
          >
            {i.decline}
          </Button>
          <Button size="lg" className="flex-1" loading={busy} onClick={accept}>
            {i.accept}
          </Button>
        </div>
      </div>
    </div>
  );
}
