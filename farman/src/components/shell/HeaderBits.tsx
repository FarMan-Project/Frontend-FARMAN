"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, Check, ChevronDown, ChevronsUpDown, LogOut, RotateCcw, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { useDb, resetDb } from "@/lib/mock/db";
import { useSession } from "@/lib/session";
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
  const cls = role === "owner" ? "bg-primary-container text-on-primary-container" : role === "supervisor" ? "bg-secondary-container text-on-secondary-container" : "bg-tertiary-container text-on-tertiary-container";
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-label-sm font-semibold", cls)}>{m.roles[role]}</span>;
}

/** Farm selector: switching reloads the context and isolates local storage. */
export function FarmSwitcher() {
  const { farm, session, selectFarm } = useSession();
  const { m } = useT(shell);
  const c = useT(common).m;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const farms = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === session?.userId && x.active)
        .map((x) => ({ m: x, f: db.farms.find((f) => f.id === x.farmId)! })),
    [session?.userId],
  );
  if (!farm) return null;
  return (
    <div ref={ref} className="relative min-w-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="flex min-w-0 max-w-full items-center gap-2 rounded px-2 py-1 transition-app hover:bg-surface-high">
        <span className="min-w-0 text-left">
          <span className="block truncate text-label-sm text-on-surface-variant">{m.farm.current}</span>
          <span className="block truncate font-serif text-headline-sm leading-tight sm:text-headline-md">{farm.name}</span>
        </span>
        {(farms?.length ?? 0) > 1 && <ChevronDown className="size-4 shrink-0 text-on-surface-variant" />}
      </button>
      {open && (farms?.length ?? 0) > 1 && (
        <div role="menu" className="absolute left-0 top-14 z-50 w-72 rounded-md border border-outline-variant bg-surface-lowest p-2 shadow-overlay">
          <p className="px-2 pb-1 text-label-sm text-on-surface-variant">{m.farm.switch}</p>
          {farms!.map(({ m: mb, f }) => (
            <button
              key={f.id}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(selectFarm(f.id));
              }}
              className="flex w-full items-center justify-between gap-2 rounded px-2 py-2.5 text-left transition-app hover:bg-surface-low"
            >
              <span>
                <span className="block font-semibold">{f.name}</span>
                <span className="block text-body-sm text-on-surface-variant">
                  {c.roles[mb.role]} · {c.farmStatus[f.status]}
                </span>
              </span>
              {f.id === farm.id && <Check className="size-4 text-success" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "Active farm" block of the dark sidebar (Bolt organisation). */
export function SidebarFarm({ platform }: { platform?: boolean }) {
  const { farm, session, selectFarm } = useSession();
  const { m } = useT(shell);
  const c = useT(common).m;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const farms = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === session?.userId && x.active)
        .map((x) => ({ m: x, f: db.farms.find((f) => f.id === x.farmId)! })),
    [session?.userId],
  );
  const box = "rounded-md border border-white/15 bg-white/[0.06] p-3";
  if (platform)
    return (
      <div className={box}>
        <p className="text-label-sm font-semibold uppercase tracking-[0.14em] text-sidebar-muted">{m.farm.platformHint}</p>
        <p className="mt-1 font-serif text-title-md text-white">{m.farm.platform}</p>
      </div>
    );
  if (!farm) return null;
  const many = (farms?.length ?? 0) > 1;
  const label = (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate font-serif text-title-md text-white">{farm.name}</span>
      <span className="block font-mono text-label-sm text-sidebar-muted">
        {farm.city} · FCFA
      </span>
    </span>
  );
  return (
    <div ref={ref} className="relative">
      <div className={box}>
        <p className="text-label-sm font-semibold uppercase tracking-[0.14em] text-sidebar-muted">{m.farm.current}</p>
        {many ? (
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" aria-label={m.farm.switch} className="mt-1 flex min-h-11 w-full items-center gap-2 rounded transition-app hover:bg-white/[0.06]">
            {label}
            <ChevronsUpDown className="size-4 shrink-0 text-sidebar-muted" />
          </button>
        ) : (
          <div className="mt-1 flex min-h-11 items-center">{label}</div>
        )}
      </div>
      {open && many && (
        <div role="menu" className="absolute inset-x-0 top-full z-50 mt-2 rounded-md border border-outline-variant bg-surface-lowest p-2 text-on-surface shadow-overlay">
          <p className="px-2 pb-1 text-label-sm text-on-surface-variant">{m.farm.switch}</p>
          {farms!.map(({ m: mb, f }) => (
            <button
              key={f.id}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(selectFarm(f.id));
              }}
              className="flex w-full items-center justify-between gap-2 rounded px-2 py-2.5 text-left transition-app hover:bg-surface-low"
            >
              <span>
                <span className="block font-semibold">{f.name}</span>
                <span className="block text-body-sm text-on-surface-variant">
                  {c.roles[mb.role]} · {c.farmStatus[f.status]}
                </span>
              </span>
              {f.id === farm.id && <Check className="size-4 text-success" />}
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
  const unread = useDb((db) => db.notifications.filter((n) => n.userId === session?.userId && !n.read && (!session?.farmId || !n.farmId || n.farmId === session.farmId)).length, [session]);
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

export function DemoBanner() {
  const { m } = useT(common);
  return (
    <div className="flex items-center justify-center gap-2 bg-inverse-surface px-4 py-1 text-center text-label-sm text-inverse-on-surface">
      <span className="size-1.5 rounded-full bg-terracotta" aria-hidden />
      {m.demo.banner}
    </div>
  );
}
