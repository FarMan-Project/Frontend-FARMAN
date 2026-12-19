"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Bell, Check, ChevronDown, ChevronsUpDown, LogOut, MapPin, RotateCcw, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { useDb, resetDb } from "@/lib/mock/db";
import { accessibleAgencies, useSession } from "@/lib/session";
import { useT } from "@/lib/i18n/provider";
import { shell } from "@/lib/i18n/messages/shell";
import { common } from "@/lib/i18n/messages/common";
import { useToast } from "@/components/ui/Toast";

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, close]);
  return ref;
}

export function RoleBadge() {
  const { role } = useSession();
  const { m } = useT(common);
  if (!role) return null;
  const cls = role === "business_owner" ? "bg-primary-container text-on-primary-container" : role === "agency_manager" ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-container text-on-tertiary-container";
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-label-sm font-semibold", cls)}>{m.roles[role]}</span>;
}

/** Nombre d'agences où l'utilisateur peut travailler dans l'organisation courante (sélection en deux temps). */
/** Agences entre lesquelles l'utilisateur peut choisir ; aucune pour le business owner, qui voit toute l'organisation. */
function useAgencyCount() {
  const { session, role } = useSession();
  const n = useDb(() => (session?.organizationId ? accessibleAgencies(session.userId, session.organizationId).length : 0), [session?.userId, session?.organizationId]) ?? 0;
  return role === "business_owner" ? 0 : n;
}

/** Organization selector: switching reloads the context and isolates local storage. */
export function OrganizationSwitcher() {
  const { organization, agency, session, selectOrganization } = useSession();
  const agencies = useAgencyCount();
  const { m } = useT(shell);
  const c = useT(common).m;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const organizations = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === session?.userId && x.active)
        .map((x) => ({ m: x, f: db.organizations.find((f) => f.id === x.organizationId)! })),
    [session?.userId],
  );
  if (!organization) return null;
  return (
    <div ref={ref} className="relative min-w-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="flex min-w-0 max-w-full items-center gap-2 rounded px-2 py-1 transition-app hover:bg-surface-high">
        <span className="min-w-0 text-left">
          <span className="block truncate text-label-sm text-on-surface-variant">{agency && agencies > 1 ? agency.name : m.organization.current}</span>
          <span className="block truncate font-serif text-headline-sm leading-tight sm:text-headline-md">{organization.name}</span>
        </span>
        {((organizations?.length ?? 0) > 1 || agencies > 1) && <ChevronDown className="size-4 shrink-0 text-on-surface-variant" />}
      </button>
      {open && ((organizations?.length ?? 0) > 1 || agencies > 1) && (
        <div role="menu" className="absolute left-0 top-14 z-50 w-72 rounded-md border border-outline-variant bg-surface-lowest p-2 shadow-overlay">
          {agencies > 1 && (
            <Link role="menuitem" href="/organisation/agence" onClick={() => setOpen(false)} className="mb-1 flex items-center gap-2 rounded px-2 py-2.5 font-semibold transition-app hover:bg-surface-low">
              <ArrowLeftRight className="size-4" /> {m.organization.changeAgency}
            </Link>
          )}
          {(organizations?.length ?? 0) > 1 && <p className="px-2 pb-1 text-label-sm text-on-surface-variant">{m.organization.switch}</p>}
          {(organizations?.length ?? 0) > 1 && organizations!.map(({ m: mb, f }) => (
            <button
              key={f.id}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(selectOrganization(f.id));
              }}
              className="flex w-full items-center justify-between gap-2 rounded px-2 py-2.5 text-left transition-app hover:bg-surface-low"
            >
              <span>
                <span className="block font-semibold">{f.name}</span>
                <span className="block text-body-sm text-on-surface-variant">
                  {c.roles[mb.role]} · {c.organizationStatus[f.status]}
                </span>
              </span>
              {f.id === organization.id && <Check className="size-4 text-success" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "Active organization" block of the dark sidebar (Bolt layout). */
export function SidebarOrganization({ platform }: { platform?: boolean }) {
  const { organization, agency, session, selectOrganization } = useSession();
  const agencies = useAgencyCount();
  const { m } = useT(shell);
  const c = useT(common).m;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const organizations = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === session?.userId && x.active)
        .map((x) => ({ m: x, f: db.organizations.find((f) => f.id === x.organizationId)! })),
    [session?.userId],
  );
  const box = "rounded-md border border-white/15 bg-white/[0.06] p-3";
  if (platform)
    return (
      <div className={box}>
        <p className="text-label-sm font-semibold uppercase tracking-[0.14em] text-sidebar-muted">{m.organization.platformHint}</p>
        <p className="mt-1 font-serif text-title-md text-white">{m.organization.platform}</p>
      </div>
    );
  if (!organization) return null;
  const many = (organizations?.length ?? 0) > 1;
  const label = (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate font-serif text-title-md text-white">{organization.name}</span>
      <span className="block font-mono text-label-sm text-sidebar-muted">
        {organization.city} · FCFA
      </span>
    </span>
  );
  return (
    <div ref={ref} className="relative">
      <div className={box}>
        <p className="text-label-sm font-semibold uppercase tracking-[0.14em] text-sidebar-muted">{m.organization.current}</p>
        {many ? (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label={m.organization.switch} className="mt-1 flex min-h-11 w-full items-center gap-2 rounded transition-app hover:bg-white/[0.06]">
            {label}
            <ChevronsUpDown className="size-4 shrink-0 text-sidebar-muted" />
          </button>
        ) : (
          <div className="mt-1 flex min-h-11 items-center">{label}</div>
        )}
        {agency && (
          <div className="mt-2 border-t border-white/10 pt-2">
            <p className="flex items-center gap-2 text-label-md text-white/90" title={m.organization.agency}>
              <MapPin className="size-4 shrink-0 text-sidebar-muted" />
              <span className="min-w-0 truncate">{agency.name}</span>
            </p>
            {agencies > 1 && (
              <Link href="/organisation/agence" className="-ml-1 mt-1 inline-flex min-h-9 items-center gap-1.5 rounded px-1 text-label-sm font-semibold text-sidebar-muted transition-app hover:bg-white/10 hover:text-white">
                <ArrowLeftRight className="size-3.5" /> {m.organization.changeAgency}
              </Link>
            )}
          </div>
        )}
      </div>
      {open && many && (
        <div role="menu" className="absolute inset-x-0 top-full z-50 mt-2 rounded-md border border-outline-variant bg-surface-lowest p-2 text-on-surface shadow-overlay">
          <p className="px-2 pb-1 text-label-sm text-on-surface-variant">{m.organization.switch}</p>
          {organizations!.map(({ m: mb, f }) => (
            <button
              key={f.id}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(selectOrganization(f.id));
              }}
              className="flex w-full items-center justify-between gap-2 rounded px-2 py-2.5 text-left transition-app hover:bg-surface-low"
            >
              <span>
                <span className="block font-semibold">{f.name}</span>
                <span className="block text-body-sm text-on-surface-variant">
                  {c.roles[mb.role]} · {c.organizationStatus[f.status]}
                </span>
              </span>
              {f.id === organization.id && <Check className="size-4 text-success" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** User card at the bottom of the dark sidebar. */
export function SidebarUser({ href }: { href: string }) {
  const { user, role } = useSession();
  const c = useT(common).m;
  if (!user) return null;
  return (
    <Link href={href} className="flex items-center gap-3 rounded-md bg-white/[0.06] p-2.5 transition-app hover:bg-white/10">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-terracotta font-mono text-label-md font-bold text-white">{initialsOf(user.name)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-label-lg font-semibold text-white">{user.name}</span>
        {role && <span className="block text-label-sm text-sidebar-muted">{c.roles[role]}</span>}
      </span>
    </Link>
  );
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function NotificationBell() {
  const { session } = useSession();
  const { m, f } = useT(shell);
  const unread = useDb((db) => db.notifications.filter((n) => n.userId === session?.userId && !n.read && (!session?.organizationId || !n.organizationId || n.organizationId === session.organizationId)).length, [session]);
  return (
    <Link href="/notifications" aria-label={`${m.nav.notifications}${unread ? ` · ${f(m.unread, { n: unread })}` : ""}`} className="relative inline-flex size-10 items-center justify-center rounded-full transition-app hover:bg-surface-high">
      <Bell className="size-[18px]" />
      {!!unread && <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-error px-1 font-mono text-[10px] font-bold text-on-error">{unread > 9 ? "9+" : unread}</span>}
    </Link>
  );
}

export function UserMenu() {
  const { user, logout } = useSession();
  const { m } = useT(shell);
  const c = useT(common).m;
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  if (!user) return null;
  const initials = initialsOf(user.name);
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={user.name} className="flex size-10 items-center justify-center rounded-full bg-terracotta font-mono text-label-md font-bold text-white transition-app hover:brightness-110">
        {initials}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-50 w-64 rounded-md border border-outline-variant bg-surface-lowest p-2 shadow-overlay">
          <div className="border-b border-outline-variant px-2 pb-2">
            <p className="font-semibold">{user.name}</p>
            <p className="truncate text-body-sm text-on-surface-variant">{user.email}</p>
          </div>
          <Link role="menuitem" href="/compte/profil" onClick={() => setOpen(false)} className="mt-1 flex items-center gap-2 rounded px-2 py-2.5 transition-app hover:bg-surface-low">
            <UserRound className="size-4" /> {m.nav.profile}
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={async () => {
              setOpen(false);
              await resetDb();
              toast({ kind: "info", title: c.demo.resetDone });
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-2.5 text-left transition-app hover:bg-surface-low"
          >
            <RotateCcw className="size-4" /> {c.demo.reset}
          </button>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              logout();
              router.push("/connexion");
            }}
            className="flex w-full items-center gap-2 rounded px-2 py-2.5 text-left text-error transition-app hover:bg-error-container/40"
          >
            <LogOut className="size-4" /> {c.actions.logout}
          </button>
        </div>
      )}
    </div>
  );
}
