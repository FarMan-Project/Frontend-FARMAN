"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, CloudCheck, CloudOff, Eye, EyeOff, Home, House, Lock, Monitor, ShieldCheck, Smartphone, Tractor, User, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Field";
import { StatusPill } from "@/components/ui/StatusPill";
import { LanguageToggle, ThemeToggle } from "@/components/shell/Toggles";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { common } from "@/lib/i18n/messages/common";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/mock/seed";
import { useSession } from "@/lib/session";
import { useOnline } from "@/lib/sync/network";

/** Illustrations de la planche d’identité (design/stitch/visual_identity). */
const MOTIFS = [
  { src: "/brand/motifs/poules-light.png", w: 165, h: 110 },
  { src: "/brand/motifs/poulailler-light.png", w: 144, h: 121 },
  { src: "/brand/motifs/tracteur-light.png", w: 135, h: 91 },
  { src: "/brand/motifs/panier-light.png", w: 107, h: 114 },
];

const field =
  "h-12 w-full rounded border border-outline-variant bg-surface-lowest pl-11 pr-4 text-body-lg text-on-surface placeholder:text-on-surface-variant/60 transition-app focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30";

/**
 * TR-01 · Connexion. Écran scindé : panneau marine illustré à gauche (motifs de la charte,
 * aperçus des deux mondes terrain et bureau), formulaire à droite. Transitions sobres.
 */
export function LoginView() {
  const { m, f } = useT(auth);
  const c = useT(common).m;
  const { login } = useSession();
  const router = useRouter();
  const params = useSearchParams();
  const online = useOnline();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  const submit = async (id = identifier, pw = password) => {
    if (!id.trim() || !pw) return setError(m.login.errors.required);
    setBusy(true);
    setError(null);
    const r = await login(id, pw, remember);
    if (!r.ok) {
      setBusy(false);
      setError(r.error === "locked" ? f(m.login.errors.locked, { s: r.retryIn ?? 60 }) : m.login.errors[r.error]);
      return;
    }
    const next = params.get("next");
    router.push(next && next.startsWith("/") && !next.startsWith("//") && r.next !== "/organisation" && !r.next.startsWith("/acces") ? next : r.next);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submit();
  };

  const demoAccounts = [
    { email: DEMO_ACCOUNTS.businessOwner, label: c.roles.business_owner, icon: Monitor },
    { email: DEMO_ACCOUNTS.agencyManager, label: c.roles.agency_manager, icon: Smartphone },
    { email: DEMO_ACCOUNTS.admin, label: c.roles.superadmin, icon: ShieldCheck },
  ];

  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface md:flex-row">
      {/* Panneau visuel */}
      <aside className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-navy p-10 text-cream md:sticky md:top-0 md:flex md:h-dvh lg:p-14">
        <Image src="/images/field-sunset.webp" alt="" fill priority sizes="50vw" className="photo-grade object-cover" />
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative z-10 flex items-end gap-6 opacity-90 lg:gap-8">
          {MOTIFS.map((mo) => (
            <Image key={mo.src} src={mo.src} alt="" aria-hidden width={mo.w} height={mo.h} className="h-14 w-auto lg:h-16" />
          ))}
        </div>

        <div className="relative z-10 my-6 flex flex-col gap-4 lg:max-w-md">
          <article className="rounded-md border border-white/15 bg-white/[0.06] p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-label-sm text-white/70">{m.pane.fieldRole}</span>
              <StatusPill tone="warning" icon={<CloudOff className="size-3.5" aria-hidden />}>
                {m.pane.fieldStatus}
              </StatusPill>
            </div>
            <p className="mt-2 font-serif text-title-md font-bold">{m.pane.fieldTitle}</p>
            <p className="font-mono text-body-sm text-white/70">{m.pane.fieldBody}</p>
          </article>
          <article className="rounded-md border border-white/15 bg-cream p-4 text-navy md:ml-10">
            <div className="flex items-center justify-between gap-3">
              <span className="text-label-sm text-navy/70">{m.pane.ownerRole}</span>
              <StatusPill tone="success" icon={<CloudCheck className="size-3.5" aria-hidden />}>
                {m.pane.ownerStatus}
              </StatusPill>
            </div>
            <p className="mt-2 font-serif text-headline-sm font-bold">{m.pane.ownerTitle}</p>
            <p className="font-mono text-body-sm text-navy/70">{m.pane.ownerBody}</p>
          </article>
        </div>

        <div className="relative z-10 max-w-md">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-label-sm font-semibold">
            <Tractor className="size-4 text-sand" aria-hidden />
            {m.pane.tag}
          </span>
          <h1 className="text-balance font-serif text-[2rem] font-bold leading-tight lg:text-display-lg">{m.pane.title}</h1>
          <p className="mt-4 text-body-lg text-white/75">{m.pane.desc}</p>
        </div>
      </aside>

      {/* Formulaire */}
      <main id="main" className="relative flex flex-1 flex-col px-6 pb-8 pt-5 sm:px-10 md:px-16 lg:px-24">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex h-11 items-center gap-2 rounded px-3 text-body-md text-on-surface-variant transition-app hover:bg-surface-container hover:text-primary">
            <Home className="size-[18px]" aria-hidden />
            {m.login.home}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-8">
          <Link href="/" aria-label="FarMan" className="mb-10 flex justify-center">
            <Image src="/brand/logo-horizontal.png" alt="FarMan" width={1086} height={326} priority className="h-16 w-auto sm:h-[72px] dark:rounded dark:bg-cream dark:p-1" />
          </Link>

          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="font-serif text-headline-lg font-bold text-primary">{m.login.title}</h2>
              <p className="text-body-md text-on-surface-variant">{m.login.lead}</p>
            </div>

            {!online && (
              <p role="status" className="flex items-start gap-2 rounded bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
                <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden /> {m.login.errors.offline}
              </p>
            )}
            {error && (
              <p role="alert" className="rounded bg-error-container px-4 py-3 text-body-md font-semibold text-on-error-container">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="identifier" className="text-label-md font-semibold">
                {m.login.identifier}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant" aria-hidden />
                <input
                  id="identifier"
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  placeholder="nom@exemple.cm · +237…"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="password" className="text-label-md font-semibold">
                  {m.login.password}
                </label>
                <button type="button" onClick={() => setForgot((x) => !x)} aria-expanded={forgot} className="text-body-sm text-primary underline-offset-4 hover:underline">
                  {m.login.forgot}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant" aria-hidden />
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(field, "pr-12")}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? m.login.hide : m.login.show}
                  aria-pressed={show}
                  className="absolute right-1 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded text-on-surface-variant hover:text-primary"
                >
                  {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
                </button>
              </div>
              {forgot && <p className="rounded bg-surface-low px-3 py-2 text-body-sm text-on-surface-variant">{m.login.forgotNote}</p>}
            </div>

            <Checkbox label={m.login.remember} description={m.login.rememberHint} checked={remember} onChange={setRemember} />

            <Button type="submit" size="lg" full loading={busy}>
              {m.login.submit}
              {!busy && <ArrowRight className="size-4" aria-hidden />}
            </Button>

            <div className="flex items-center gap-3 text-body-sm text-on-surface-variant" aria-hidden>
              <span className="h-px flex-1 bg-outline-variant" />
              {m.login.or}
              <span className="h-px flex-1 bg-outline-variant" />
            </div>

            <Button href="/inscription" variant="secondary" size="lg" full icon={<House className="size-4" aria-hidden />}>
              {m.login.create}
            </Button>
          </form>

          {/* Accès démo : compact, sous le formulaire */}
          <section className="mt-8 rounded-md border border-dashed border-outline-variant p-3">
            <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
              <h3 className="text-label-md font-semibold text-primary">{m.login.demo}</h3>
              <span className="font-mono text-body-sm text-on-surface-variant">{f(m.login.demoHint, { password: DEMO_PASSWORD })}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  disabled={busy}
                  title={d.email}
                  onClick={() => {
                    setIdentifier(d.email);
                    setPassword(DEMO_PASSWORD);
                    void submit(d.email, DEMO_PASSWORD);
                  }}
                  className="flex min-h-16 flex-col items-center justify-center gap-1 rounded bg-surface-low px-1 py-2 text-center transition-app hover:bg-surface-high disabled:opacity-50"
                >
                  <d.icon className="size-5 text-tertiary" aria-hidden />
                  <span className="text-label-sm font-semibold leading-tight">{d.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <p className="text-center text-body-sm text-on-surface-variant">FarMan · ENSPY Yaoundé</p>
      </main>
    </div>
  );
}
