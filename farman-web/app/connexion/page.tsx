"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"
import { DEMO_PASSWORD } from "@/lib/services/mock"
import { ServiceError } from "@/lib/services"
import type { DictionaryKey } from "@/lib/i18n/fr"
import { homeFor, useAuth } from "@/providers/AuthProvider"
import { useT } from "@/providers/PreferencesProvider"
import { LogoHorizontal } from "@/components/brand/Logo"
import { LocaleToggle } from "@/components/layout/HeaderControls"
import { Button, ButtonLink } from "@/components/ui/Button"
import { Callout } from "@/components/ui/Feedback"
import { Icon } from "@/components/ui/Icon"
import { StatusPill } from "@/components/ui/StatusPill"

/** Comptes de démonstration, un par rôle (CdC §5.2). */
const DEMO_ACCOUNTS: { roleKey: DictionaryKey; identifier: string; icon: string }[] = [
  { roleKey: "role.owner", identifier: "proprietaire@ferme-akwa.cm", icon: "agriculture" },
  { roleKey: "role.supervisor", identifier: "superviseur@ferme-akwa.cm", icon: "badge" },
  { roleKey: "role.superadmin", identifier: "admin@farman.cm", icon: "shield_person" },
]

/** Illustrations complémentaires de la planche d'identité (design/stitch/visual_identity). */
const MOTIFS = [
  { src: "/brand/motifs/poules-light.png", w: 165, h: 110 },
  { src: "/brand/motifs/poulailler-light.png", w: 144, h: 121 },
  { src: "/brand/motifs/tracteur-light.png", w: 135, h: 91 },
  { src: "/brand/motifs/panier-light.png", w: 107, h: 114 },
]

/**
 * TR-01 · Connexion. Organisation reprise de Production Core (écran
 * scindé : panneau visuel à gauche, formulaire à droite), habillée avec
 * l'identité FarMan : marine, crème, illustrations de marque, aperçus
 * réels du produit plutôt que photo de stock. Animations d'entrée ≤ 200 ms.
 */
export default function LoginPage() {
  const t = useT()
  const router = useRouter()
  const { login, status, session } = useAuth()
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Déjà connecté : retour direct à son espace.
  useEffect(() => {
    if (status === "authenticated" && session) router.replace(homeFor(session.claims.role))
  }, [status, session, router])

  async function submit(id: string, pw: string) {
    setBusy(true)
    setError(null)
    try {
      const outcome = await login(id, pw)
      if (outcome.kind === "redirect") router.replace(outcome.to)
      else if (outcome.kind === "choose-farm") router.push("/choix-ferme")
      else router.push(`/acces-suspendu?ferme=${outcome.farm.id}`)
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : ""
      setError(msg.startsWith("locked:") ? t("auth.login.locked", { minutes: msg.split(":")[1] }) : t("auth.login.invalid"))
      setBusy(false)
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    submit(identifier, password)
  }

  const field =
    "min-h-12 w-full rounded-btn border border-outline-variant bg-surface-container-lowest pl-11 pr-4 text-body-lg text-on-surface placeholder:text-on-surface-variant/60 transition-colors duration-100 focus:border-primary"

  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface md:flex-row">
      {/* ── Panneau visuel ─────────────────────────────── */}
      <aside className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-navy p-10 text-cream md:sticky md:top-0 md:flex md:h-dvh lg:p-14">
        <div className="relative flex animate-fade items-end gap-6 opacity-90 lg:gap-8">
          {MOTIFS.map((m) => (
            <Image key={m.src} src={m.src} alt="" aria-hidden width={m.w} height={m.h} className="h-14 w-auto lg:h-16" />
          ))}
        </div>

        {/* Aperçus réels : les deux mondes (terrain et bureau), farman_design_system.md règle 5 */}
        <div className="relative my-6 flex flex-col gap-4 lg:max-w-md">
          <article
            className="animate-enter rounded-card border border-white/15 bg-white/[0.06] p-4 [animation-delay:60ms]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-label-sm text-sidebar-muted">{t("auth.pane.fieldRole")}</span>
              <StatusPill tone="warning" icon="cloud_off">
                {t("auth.pane.fieldStatus")}
              </StatusPill>
            </div>
            <p className="mt-2 font-headline text-title-md">{t("auth.pane.fieldTitle")}</p>
            <p className="font-mono text-mono-sm text-sidebar-muted">{t("auth.pane.fieldBody")}</p>
          </article>
          <article className="animate-enter rounded-card border border-white/15 bg-cream p-4 text-navy md:ml-10 [animation-delay:120ms]">
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-label-sm text-navy/70">{t("auth.pane.ownerRole")}</span>
              <StatusPill tone="success" icon="cloud_done">
                {t("auth.pane.ownerStatus")}
              </StatusPill>
            </div>
            <p className="mt-2 font-headline text-headline-sm">{t("auth.pane.ownerTitle")}</p>
            <p className="font-mono text-mono-sm text-navy/70">{t("auth.pane.ownerBody")}</p>
          </article>
        </div>

        <div className="relative max-w-md animate-enter [animation-delay:180ms]">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-label text-label-sm">
            <Icon name="agriculture" size={16} className="text-sand" />
            {t("auth.pane.tag")}
          </span>
          <h1 className="font-display text-display-lg-mobile text-balance lg:text-display-lg">{t("auth.pane.title")}</h1>
          <p className="mt-4 text-body-lg text-sidebar-muted">{t("auth.pane.desc")}</p>
        </div>
      </aside>

      {/* ── Formulaire ─────────────────────────────────── */}
      <main className="relative flex flex-1 flex-col px-6 pb-10 pt-5 sm:px-10 md:px-16 lg:px-24">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-btn px-3 text-body-md text-on-surface-variant transition-colors duration-100 hover:bg-surface-container hover:text-primary"
          >
            <Icon name="home" size={18} />
            {t("auth.login.home")}
          </Link>
          <LocaleToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 animate-enter flex-col justify-center py-8 [animation-delay:60ms]">
          <div className="mb-10 flex justify-center">
            <LogoHorizontal priority className="h-16 sm:h-[72px]" />
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-lg text-primary">{t("auth.login.title")}</h2>
              <p className="text-body-md text-on-surface-variant">{t("auth.login.subtitle")}</p>
            </div>

            {error && <Callout tone="error" title={error} className="animate-enter" />}

            <div className="flex flex-col gap-2">
              <label htmlFor="identifier" className="font-label text-label-md">
                {t("auth.login.identifier")}
              </label>
              <div className="relative">
                <Icon name="person" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input
                  id="identifier"
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  placeholder="nom@ferme.cm · +237…"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="font-label text-label-md">
                  {t("auth.login.password")}
                </label>
                <Link href="/mot-de-passe-oublie" className="text-body-sm text-primary underline-offset-4 hover:underline">
                  {t("auth.login.forgot")}
                </Link>
              </div>
              <div className="relative">
                <Icon name="lock" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? t("auth.login.hidePassword") : t("auth.login.showPassword")}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-btn text-on-surface-variant hover:text-primary"
                >
                  <Icon name={showPassword ? "visibility_off" : "visibility"} />
                </button>
              </div>
            </div>

            <label className="flex min-h-11 items-center gap-3 text-body-md">
              <input type="checkbox" defaultChecked className="h-5 w-5 accent-primary" />
              {t("auth.login.offline")}
            </label>

            <Button type="submit" variant="primary" size="lg" iconRight={busy ? undefined : "arrow_forward"} disabled={busy || !identifier || !password}>
              {busy ? t("auth.login.submitting") : t("auth.login.submit")}
            </Button>

            <div className="flex items-center gap-3 text-body-sm text-on-surface-variant" aria-hidden>
              <span className="h-px flex-1 bg-outline-variant" />
              {t("auth.login.or")}
              <span className="h-px flex-1 bg-outline-variant" />
            </div>

            <ButtonLink href="/inscription" variant="secondary" size="lg" icon="add_home">
              {t("auth.login.register")}
            </ButtonLink>
          </form>

          {/* Accès démo : compact, sous le formulaire */}
          <section className="mt-8 rounded-card border border-dashed border-outline-variant p-3">
            <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
              <h3 className="font-label text-label-md text-primary">{t("auth.login.demo")}</h3>
              <span className="font-mono text-mono-sm text-on-surface-variant">{DEMO_PASSWORD}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.identifier}
                  type="button"
                  disabled={busy}
                  title={`${t("auth.login.demoOpen")} · ${a.identifier}`}
                  onClick={() => {
                    setIdentifier(a.identifier)
                    setPassword(DEMO_PASSWORD)
                    submit(a.identifier, DEMO_PASSWORD)
                  }}
                  className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-btn bg-surface-container-low px-1 py-2 text-center transition-colors duration-100 hover:bg-surface-container-high disabled:opacity-50"
                >
                  <Icon name={a.icon} className="text-tertiary" />
                  <span className="font-label text-label-sm leading-tight">{t(a.roleKey)}</span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <p className="text-center text-body-sm text-on-surface-variant">FarMan · ENSPY Yaoundé · {t("app.tagline")}</p>
      </main>
    </div>
  )
}
