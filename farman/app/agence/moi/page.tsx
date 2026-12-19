"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, ChevronRight, CloudDownload, Contact, LayoutGrid, LogOut, RefreshCw, UserRound } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { LanguageToggle, ThemeToggle } from "@/components/shell/Toggles";
import { useSyncState } from "@/components/shell/SyncBadge";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common } from "@/lib/i18n/messages/common";
import { org } from "@/lib/i18n/messages/organization";
import { useSession } from "@/lib/session";

export default function MePage() {
  const { m, f } = useT(sup);
  const me = m.me;
  const c = useT(common).m;
  const o = useT(org).m;
  const { user, organization, logout } = useSession();
  const { pending } = useSyncState();
  const router = useRouter();
  if (!user) return null;
  const links = [
    { href: "/compte/profil", icon: <UserRound className="size-5" />, label: me.profile },
    { href: "/agence/synchronisation", icon: <RefreshCw className="size-5" />, label: me.queue, badge: pending || undefined },
    { href: "/agence/preparation", icon: <CloudDownload className="size-5" />, label: me.prepare },
    { href: "/notifications", icon: <Bell className="size-5" />, label: me.notifications },
    { href: "/agence/espaces", icon: <LayoutGrid className="size-5" />, label: o.tree.title },
    { href: "/agence/personnel", icon: <Contact className="size-5" />, label: o.requests.title },
  ];
  return (
    <div className="space-y-5 lg:max-w-3xl">
      <div className="flex items-center gap-4">
        <span className="flex size-16 items-center justify-center rounded-full bg-terracotta font-mono text-headline-sm font-bold text-white">
          {user.name
            .split(/\s+/)
            .map((x) => x[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div>
          <h1 className="font-serif text-headline-lg">{user.name}</h1>
          <p className="text-body-lg text-on-surface-variant">
            {c.roles.agency_manager} · {organization?.name}
          </p>
        </div>
      </div>
      <Card>
        <ul className="divide-y divide-outline-variant">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="flex min-h-16 items-center gap-3 px-5">
                <span className="text-on-surface-variant">{l.icon}</span>
                <span className="flex-1 text-body-lg font-semibold">{l.label}</span>
                {l.badge && <span className="rounded-full bg-tertiary px-2 font-mono text-label-sm text-on-tertiary">{l.badge}</span>}
                <ChevronRight className="size-5 text-on-surface-variant" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>
      <Card className="divide-y divide-outline-variant">
        <div className="flex min-h-16 items-center justify-between px-5">
          <span className="text-body-lg font-semibold">{me.language}</span>
          <LanguageToggle />
        </div>
        <div className="flex min-h-16 items-center justify-between px-5">
          <span className="text-body-lg font-semibold">{me.theme}</span>
          <ThemeToggle className="border border-outline-variant" />
        </div>
      </Card>
      <button
        type="button"
        onClick={() => {
          logout();
          router.push("/connexion");
        }}
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-md border border-error/40 text-body-lg font-semibold text-error"
      >
        <LogOut className="size-5" /> {me.logout}
      </button>
      {pending > 0 && <p className="text-center text-body-md text-on-surface-variant">{f(me.logoutWarn, { n: pending })}</p>}
    </div>
  );
}
