"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Boxes,
  Building2,
  CalendarCheck2,
  ClipboardPen,
  Egg,
  Gauge,
  HandCoins,
  Layers3,
  LayoutGrid,
  ListChecks,
  Menu,
  PackagePlus,
  Plus,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  TriangleAlert,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { shell } from "@/lib/i18n/messages/shell";
import { BrandMark } from "./Brand";
import { DemoBanner, FarmSwitcher, NotificationBell, RoleBadge, UserMenu } from "./HeaderBits";
import { SyncBadge } from "./SyncBadge";
import { LanguageToggle, ThemeToggle } from "./Toggles";
import { useSession } from "@/lib/session";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
}

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
}

function SkipLink() {
  const { m } = useT(shell);
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
      {m.skip}
    </a>
  );
}

function SideNav({ groups, onNavigate }: { groups: { label?: string; items: NavItem[] }[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-5">
      {groups.map((g, i) => (
        <div key={i}>
          {g.label && <p className="mb-1.5 px-3 text-label-sm font-semibold uppercase tracking-[0.14em] text-on-surface-variant">{g.label}</p>}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((it) => {
              const active = isActive(pathname, it);
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded px-3 text-label-lg font-semibold transition-app",
                      active ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-high hover:text-on-surface",
                    )}
                  >
                    <span className="[&>svg]:size-[18px]">{it.icon}</span>
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function DesktopShell({ groups, queueHref, homeHref, children, showFarm = true }: { groups: { label?: string; items: NavItem[] }[]; queueHref: string; homeHref: string; children: ReactNode; showFarm?: boolean }) {
  const [open, setOpen] = useState(false);
  const { m } = useT(shell);
  return (
    <div className="min-h-dvh bg-surface">
      <SkipLink />
      <DemoBanner />
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-outline-variant bg-surface-low px-3 py-4 lg:flex">
          <BrandMark href={homeHref} className="mb-6 px-2" />
          <div className="flex-1 overflow-y-auto">
            <SideNav groups={groups} />
          </div>
          <div className="border-t border-outline-variant px-2 pt-3">
            <LanguageToggle />
          </div>
        </aside>
        {open && (
          <div className="fixed inset-0 z-[70] bg-inverse-surface/40 lg:hidden" onClick={() => setOpen(false)}>
            <aside className="h-full w-72 overflow-y-auto bg-surface-low px-3 py-4" onClick={(e) => e.stopPropagation()}>
              <div className="mb-6 flex items-center justify-between">
                <BrandMark href={homeHref} />
                <button type="button" aria-label="Fermer" onClick={() => setOpen(false)} className="flex size-10 items-center justify-center rounded hover:bg-surface-high">
                  <X className="size-5" />
                </button>
              </div>
              <SideNav groups={groups} onNavigate={() => setOpen(false)} />
              <div className="mt-6 px-2">
                <LanguageToggle />
              </div>
            </aside>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-outline-variant bg-surface/90 px-3 backdrop-blur sm:px-6">
            <button type="button" aria-label={m.menu} onClick={() => setOpen(true)} className="flex size-10 items-center justify-center rounded hover:bg-surface-high lg:hidden">
              <Menu className="size-5" />
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {showFarm ? <FarmSwitcher /> : <span className="font-serif text-headline-sm">{m.farm.platform}</span>}
              <span className="hidden sm:inline-flex">
                <RoleBadge />
              </span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              {showFarm && <SyncBadge queueHref={queueHref} />}
              <NotificationBell />
              <ThemeToggle />
              <UserMenu />
            </div>
          </header>
          <main id="main" className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export function OwnerShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const groups = [
    { items: [{ href: "/proprietaire/tableau-de-bord", label: m.nav.dashboard, icon: <Gauge /> }] },
    {
      label: m.nav.groupFarm,
      items: [
        { href: "/proprietaire/organisation", label: m.nav.organisation, icon: <LayoutGrid /> },
        { href: "/proprietaire/referentiels", label: m.nav.referentials, icon: <SlidersHorizontal /> },
        { href: "/proprietaire/equipe", label: m.nav.team, icon: <Users /> },
        { href: "/proprietaire/parametres", label: m.nav.settings, icon: <Settings2 /> },
      ],
    },
    {
      label: m.nav.groupOps,
      items: [
        { href: "/proprietaire/stocks", label: m.nav.stocks, icon: <Boxes />, exact: true },
        { href: "/proprietaire/stocks/catalogue", label: m.nav.catalogue, icon: <ListChecks /> },
        { href: "/proprietaire/stocks/reception", label: m.nav.receipt, icon: <PackagePlus /> },
        { href: "/proprietaire/lots", label: m.nav.lots, icon: <Layers3 /> },
      ],
    },
    {
      label: m.nav.groupCommerce,
      items: [
        { href: "/proprietaire/ventes", label: m.nav.sales, icon: <Store />, exact: true },
        { href: "/proprietaire/ventes/nouvelle", label: m.nav.newSale, icon: <HandCoins /> },
      ],
    },
  ];
  return (
    <DesktopShell groups={groups} queueHref="/proprietaire/tableau-de-bord#synchronisation" homeHref="/proprietaire/tableau-de-bord">
      {children}
    </DesktopShell>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const groups = [
    {
      items: [
        { href: "/admin", label: m.nav.platform, icon: <ShieldCheck />, exact: true },
        { href: "/admin/fermes", label: m.nav.farms, icon: <Building2 />, exact: true },
        { href: "/admin/fermes/nouvelle", label: m.nav.newFarm, icon: <Plus /> },
      ],
    },
  ];
  return (
    <DesktopShell groups={groups} queueHref="/admin" homeHref="/admin" showFarm={false}>
      {children}
    </DesktopShell>
  );
}

/** Supervisor: phone first, bottom navigation, ≥48px targets, ≥16px text. */
export function SupervisorShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const pathname = usePathname();
  const items: NavItem[] = [
    { href: "/superviseur", label: m.nav.day, icon: <CalendarCheck2 />, exact: true },
    { href: "/superviseur/lots", label: m.nav.lots, icon: <Egg /> },
    { href: "/superviseur/journal", label: m.nav.entry, icon: <ClipboardPen /> },
    { href: "/notifications", label: m.nav.alerts, icon: <TriangleAlert /> },
    { href: "/superviseur/moi", label: m.nav.me, icon: <UserRound /> },
  ];
  const activeFor = (it: NavItem) =>
    it.href === "/superviseur/moi" ? ["/superviseur/moi", "/superviseur/synchronisation", "/superviseur/preparation", "/compte/profil"].some((p) => pathname.startsWith(p)) : it.href === "/superviseur/lots" ? pathname.startsWith("/superviseur/lots") || pathname.startsWith("/superviseur/enclos") : isActive(pathname, it);
  return (
    <div className="min-h-dvh bg-surface pb-[76px] text-body-lg">
      <SkipLink />
      <DemoBanner />
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-2 px-3">
          <BrandMark href="/superviseur" compact />
          <div className="min-w-0 flex-1">
            <FarmSwitcher />
          </div>
          <SyncBadge queueHref="/superviseur/synchronisation" compact />
          <NotificationBell />
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-3xl px-4 py-5">
        {children}
      </main>
      <nav aria-label={m.menu} className="fixed inset-x-0 bottom-0 z-50 border-t border-outline-variant bg-surface-lowest/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="mx-auto grid h-[68px] max-w-3xl grid-cols-5">
          {items.map((it) => {
            const active = activeFor(it);
            return (
              <li key={it.href}>
                <Link href={it.href} aria-current={active ? "page" : undefined} className={cn("flex h-full flex-col items-center justify-center gap-1 text-label-sm font-semibold transition-app", active ? "text-primary" : "text-on-surface-variant")}>
                  <span className={cn("flex h-8 w-14 items-center justify-center rounded-full transition-app [&>svg]:size-5", active && "bg-primary-container text-on-primary-container")}>{it.icon}</span>
                  {it.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

/** Account pages adopt the shell of the active role. */
export function RoleShell({ children }: { children: ReactNode }) {
  const { role } = useSession();
  if (role === "supervisor") return <SupervisorShell>{children}</SupervisorShell>;
  if (role === "superadmin") return <AdminShell>{children}</AdminShell>;
  if (role === "owner") return <OwnerShell>{children}</OwnerShell>;
  return (
    <div className="min-h-dvh bg-surface">
      <header className="flex h-16 items-center justify-between border-b border-outline-variant px-4">
        <BrandMark />
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
