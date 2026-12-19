"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Boxes,
  Building2,
  CalendarCheck2,
  ChevronRight,
  ClipboardPen,
  Contact,
  CloudDownload,
  Egg,
  Gauge,
  HandCoins,
  HeartPulse,
  Layers3,
  LayoutGrid,
  ListChecks,
  Menu,
  PackageOpen,
  PackagePlus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Skull,
  SlidersHorizontal,
  PawPrint,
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
import { OrganizationSwitcher, NotificationBell, SidebarOrganization, SidebarUser, UserMenu } from "./HeaderBits";
import { SyncBadge } from "./SyncBadge";
import { LanguageToggle, ThemeToggle } from "./Toggles";
import { useSession } from "@/lib/session";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
  /** Extra path prefixes that keep this entry active. */
  match?: string[];
  /** Path prefixes owned by a more specific entry. */
  exclude?: string[];
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

const under = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

function isActive(pathname: string, item: NavItem) {
  if (item.exclude?.some((p) => under(pathname, p))) return false;
  if (item.match?.some((p) => under(pathname, p))) return true;
  return item.exact ? pathname === item.href : under(pathname, item.href);
}

function SkipLink() {
  const { m } = useT(shell);
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
      {m.skip}
    </a>
  );
}

/** Grouped navigation on the dark sidebar. */
function SideNav({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-5">
      {groups.map((g, i) => (
        <div key={i}>
          {g.label && <p className="mb-1.5 px-3 text-label-sm font-semibold uppercase tracking-[0.16em] text-sidebar-muted">{g.label}</p>}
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
                      "flex min-h-11 items-center gap-3 rounded px-3 text-label-lg transition-app",
                      active ? "bg-cream font-semibold text-navy" : "text-white/80 hover:bg-white/[0.08] hover:text-white",
                    )}
                  >
                    <span className="[&>svg]:size-[18px]">{it.icon}</span>
                    <span className="flex-1">{it.label}</span>
                    {active && <span className="size-1.5 rounded-full bg-terracotta" aria-hidden />}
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

function Sidebar({ groups, homeHref, userHref, platform, onClose }: { groups: NavGroup[]; homeHref: string; userHref: string; platform?: boolean; onClose?: () => void }) {
  const { m } = useT(shell);
  return (
    <div className="flex h-full flex-col bg-sidebar text-white">
      <div className="flex items-center justify-between gap-2 px-4 pt-5">
        <span className="inline-flex rounded-md bg-cream py-0.5 pl-1 pr-3">
          <BrandMark href={homeHref} tone="navy" />
        </span>
        {onClose && (
          <button type="button" aria-label={m.close} onClick={onClose} className="flex size-11 items-center justify-center rounded text-sidebar-muted transition-app hover:bg-white/10 hover:text-white">
            <X className="size-5" />
          </button>
        )}
      </div>
      <div className="px-4 pt-5">
        <SidebarOrganization platform={platform} />
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-5 pt-5">
        <SideNav groups={groups} onNavigate={onClose} />
      </div>
      <div className="space-y-3 border-t border-white/10 px-4 py-4">
        <SidebarUser href={userHref} />
        {onClose && <LanguageToggle inverse className="sm:hidden" />}
      </div>
    </div>
  );
}

/** Context trail shown in the header: organization › group › page. */
function HeaderTrail({ groups, root, rootHref }: { groups: NavGroup[]; root: string; rootHref: string }) {
  const pathname = usePathname();
  const { m } = useT(shell);
  let group: string | undefined;
  let item: NavItem | undefined;
  for (const g of groups) {
    const hit = g.items.find((it) => isActive(pathname, it));
    if (hit) {
      group = g.label;
      item = hit;
      break;
    }
  }
  const extra: Record<string, string> = { "/notifications": m.nav.notifications, "/compte/profil": m.nav.profile, "/agence/moi": m.nav.me };
  const label = item?.label ?? Object.entries(extra).find(([p]) => under(pathname, p))?.[1];
  const crumbs: { label: string; href?: string }[] = [{ label: root, href: rootHref }];
  if (group) crumbs.push({ label: group });
  if (label) crumbs.push({ label, href: item && pathname !== item.href ? item.href : undefined });
  return (
    <nav aria-label={m.breadcrumb} className="min-w-0">
      <ol className="flex items-center gap-1.5 truncate text-label-lg text-on-surface-variant">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-1.5">
              {c.href ? (
                <Link href={c.href} className={cn("truncate rounded px-1 py-0.5 transition-app hover:bg-surface-high hover:text-on-surface", last && "font-semibold text-on-surface")}>
                  {c.label}
                </Link>
              ) : (
                <span className={cn("truncate px-1", last && "font-semibold text-on-surface")} aria-current={last ? "page" : undefined}>
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3.5 shrink-0" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const SIDEBAR_W = "lg:pl-[268px]";

function DesktopShell({ groups, queueHref, homeHref, userHref, children, platform }: { groups: NavGroup[]; queueHref: string; homeHref: string; userHref: string; children: ReactNode; platform?: boolean }) {
  const [open, setOpen] = useState(false);
  const { m } = useT(shell);
  const { organization } = useSession();
  return (
    <div className="min-h-dvh bg-surface">
      <SkipLink />
      <aside aria-label={m.menu} className="fixed inset-y-0 left-0 z-40 hidden w-[268px] lg:block">
        <Sidebar groups={groups} homeHref={homeHref} userHref={userHref} platform={platform} />
      </aside>
      {open && (
        <div className="fixed inset-0 z-[70] bg-inverse-surface/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside aria-label={m.menu} className="h-full w-[280px] max-w-[85vw]" onClick={(e) => e.stopPropagation()}>
            <Sidebar groups={groups} homeHref={homeHref} userHref={userHref} platform={platform} onClose={() => setOpen(false)} />
          </aside>
        </div>
      )}
      <div className={cn("flex min-h-dvh flex-col", SIDEBAR_W)}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-outline-variant bg-surface/90 px-3 backdrop-blur sm:px-6">
          <button type="button" aria-label={m.menu} onClick={() => setOpen(true)} className="flex size-11 items-center justify-center rounded transition-app hover:bg-surface-high lg:hidden">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="min-w-0 lg:hidden">{platform ? <span className="block truncate font-serif text-headline-sm">{m.organization.platform}</span> : <OrganizationSwitcher />}</div>
            <span className="hidden lg:block">
              <HeaderTrail groups={groups} root={platform ? m.organization.platform : (organization?.name ?? "")} rootHref={homeHref} />
            </span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageToggle className="hidden sm:inline-flex" />
            {!platform && <SyncBadge queueHref={queueHref} iconOnPhone />}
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
  );
}

export function OwnerShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const groups: NavGroup[] = [
    { items: [{ href: "/proprietaire/tableau-de-bord", label: m.nav.dashboard, icon: <Gauge /> }] },
    {
      label: m.nav.groupOrganization,
      items: [
        { href: "/proprietaire/agences", label: m.nav.agencies, icon: <Building2 /> },
        { href: "/proprietaire/espaces", label: m.nav.spaces, icon: <LayoutGrid /> },
        { href: "/proprietaire/profils", label: m.nav.profiles, icon: <PawPrint /> },
        { href: "/proprietaire/referentiels", label: m.nav.referentials, icon: <SlidersHorizontal /> },
        { href: "/proprietaire/equipe", label: m.nav.team, icon: <Users /> },
        { href: "/proprietaire/personnel", label: m.nav.staff, icon: <Contact /> },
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
    <DesktopShell groups={groups} queueHref="/proprietaire/tableau-de-bord#synchronisation" homeHref="/proprietaire/tableau-de-bord" userHref="/compte/profil">
      {children}
    </DesktopShell>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const groups: NavGroup[] = [
    {
      items: [
        { href: "/admin", label: m.nav.platform, icon: <ShieldCheck />, exact: true },
        { href: "/admin/organisations", label: m.nav.organizations, icon: <Building2 /> },
      ],
    },
  ];
  return (
    <DesktopShell groups={groups} queueHref="/admin" homeHref="/admin" userHref="/compte/profil" platform>
      {children}
    </DesktopShell>
  );
}

/**
 * Agency manager: phone first (bottom navigation, ≥48px targets, ≥16px text).
 * From `lg` up, the same dark sidebar as the owner replaces the bottom bar,
 * so the space is usable on a desktop instead of a stretched phone column.
 */
export function AgencyShell({ children }: { children: ReactNode }) {
  const { m } = useT(shell);
  const { organization } = useSession();
  const pathname = usePathname();
  const lotsMatch = ["/agence/lots", "/agence/enclos"];
  const meMatch = ["/agence/moi", "/agence/synchronisation", "/agence/preparation", "/agence/espaces", "/agence/personnel", "/compte/profil"];
  const items: NavItem[] = [
    { href: "/agence", label: m.nav.day, icon: <CalendarCheck2 />, exact: true },
    { href: "/agence/lots", label: m.nav.lots, icon: <Egg />, match: lotsMatch },
    { href: "/agence/journal", label: m.nav.entry, icon: <ClipboardPen />, match: ["/agence/sante", "/agence/pertes"] },
    { href: "/notifications", label: m.nav.alerts, icon: <TriangleAlert /> },
    { href: "/agence/moi", label: m.nav.me, icon: <UserRound />, match: meMatch },
  ];
  const groups: NavGroup[] = [
    { items: [{ href: "/agence", label: m.nav.day, icon: <CalendarCheck2 />, exact: true }] },
    {
      label: m.nav.groupEntries,
      items: [
        { href: "/agence/journal", label: m.nav.entry, icon: <ClipboardPen /> },
        { href: "/agence/sante/acte", label: m.nav.healthAct, icon: <HeartPulse /> },
        { href: "/agence/pertes/nouvelle", label: m.nav.loss, icon: <Skull /> },
        { href: "/agence/lots/installer", label: m.nav.install, icon: <PackageOpen /> },
      ],
    },
    {
      label: m.nav.groupFollow,
      items: [
        { href: "/agence/lots", label: m.nav.lots, icon: <Egg />, match: ["/agence/enclos"], exclude: ["/agence/lots/installer"] },
        { href: "/notifications", label: m.nav.alerts, icon: <TriangleAlert /> },
      ],
    },
    {
      label: m.nav.groupOrganization,
      items: [
        { href: "/agence/espaces", label: m.nav.spaces, icon: <LayoutGrid /> },
        { href: "/agence/personnel", label: m.nav.staffRequests, icon: <Contact /> },
      ],
    },
    {
      label: m.nav.groupOffline,
      items: [
        { href: "/agence/preparation", label: m.nav.prepare, icon: <CloudDownload /> },
        { href: "/agence/synchronisation", label: m.nav.sync, icon: <RefreshCw /> },
      ],
    },
  ];

  return (
    <div className="min-h-dvh bg-surface pb-[76px] text-body-lg lg:pb-0">
      <SkipLink />
      <aside aria-label={m.menu} className="fixed inset-y-0 left-0 z-40 hidden w-[268px] lg:block">
        <Sidebar groups={groups} homeHref="/agence" userHref="/agence/moi" />
      </aside>
      <div className={SIDEBAR_W}>
        {/* Phone header */}
        <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface/95 backdrop-blur lg:hidden">
          <div className="mx-auto flex h-16 max-w-3xl items-center gap-2 px-3">
            <BrandMark href="/agence" compact />
            <div className="min-w-0 flex-1">
              <OrganizationSwitcher />
            </div>
            <SyncBadge queueHref="/agence/synchronisation" compact />
            <NotificationBell />
          </div>
        </header>
        {/* Desktop header */}
        <header className="sticky top-0 z-30 hidden h-16 items-center gap-2 border-b border-outline-variant bg-surface/90 px-8 backdrop-blur lg:flex">
          <div className="min-w-0 flex-1">
            <HeaderTrail groups={groups} root={organization?.name ?? ""} rootHref="/agence" />
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <SyncBadge queueHref="/agence/synchronisation" />
            <NotificationBell />
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-3xl px-4 py-5 lg:max-w-[1200px] lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
      <nav aria-label={m.menu} className="fixed inset-x-0 bottom-0 z-50 border-t border-outline-variant bg-surface-lowest/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid h-[68px] max-w-3xl grid-cols-5">
          {items.map((it) => {
            const active = isActive(pathname, it);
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
  if (role === "agency_manager") return <AgencyShell>{children}</AgencyShell>;
  if (role === "superadmin") return <AdminShell>{children}</AdminShell>;
  if (role === "business_owner") return <OwnerShell>{children}</OwnerShell>;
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
