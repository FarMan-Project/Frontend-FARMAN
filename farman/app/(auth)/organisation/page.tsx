"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, Building2, Clock, Lock, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { common } from "@/lib/i18n/messages/common";
import { useDb } from "@/lib/mock/db";
import { lastOrganizationOf, useSession } from "@/lib/session";

export default function OrganizationChooserPage() {
  const { m } = useT(auth);
  const c = useT(common).m;
  const { ready, session, user, selectOrganization } = useSession();
  const router = useRouter();
  const organizations = useDb(
    (db) =>
      db.memberships
        .filter((x) => x.userId === session?.userId && x.active)
        .map((x) => ({ m: x, f: db.organizations.find((f) => f.id === x.organizationId)! }))
        .filter((x) => x.f),
    [session?.userId],
  );

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/connexion?next=/organisation");
    else if (user?.platformRole === "superadmin") router.replace("/admin");
    else if (organizations && organizations.length === 1) router.replace(selectOrganization(organizations[0].f.id));
  }, [ready, session, user, organizations, router, selectOrganization]);

  if (!ready || !organizations || !session || organizations.length === 1) return <Skeleton className="h-80" />;
  const last = lastOrganizationOf(session.userId);
  const isOwner = organizations.some((x) => x.m.role === "business_owner");

  return (
    <div>
      <h1 className="font-serif text-[2.4rem] font-bold leading-tight">{m.organization.title}</h1>
      <p className="mt-2 text-body-lg text-on-surface-variant">{m.organization.lead}</p>
      {organizations.length === 0 ? (
        <div className="mt-8 rounded-md border border-dashed border-outline-variant p-6 text-center">
          <p className="font-serif text-headline-sm">{m.organization.none}</p>
          <p className="mt-2 text-body-md text-on-surface-variant">{m.organization.noneHint}</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {organizations.map(({ m: mb, f }) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => router.push(selectOrganization(f.id))}
                className={cn("group flex w-full items-center gap-4 rounded-md border bg-surface-lowest p-4 text-left transition-app hover:border-primary", f.id === last ? "border-primary" : "border-outline-variant")}
              >
                <span className={cn("flex size-12 shrink-0 items-center justify-center rounded", f.status === "suspended" ? "bg-error-container text-on-error-container" : "bg-tertiary-container text-on-tertiary-container")}>
                  {f.status === "suspended" ? <Lock className="size-5" /> : <Building2 className="size-5" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-headline-sm">{f.name}</span>
                  <span className="block text-body-md text-on-surface-variant">
                    {c.roles[mb.role]} · {f.city} · {f.status === "suspended" ? m.organization.suspended : c.organizationStatus[f.status]}
                  </span>
                  {f.id === last && (
                    <span className="mt-1 inline-flex items-center gap-1 text-label-sm font-semibold text-primary">
                      <Clock className="size-3.5" /> {m.organization.last}
                    </span>
                  )}
                </span>
                <ArrowRight className="size-5 text-on-surface-variant transition-transform group-hover:translate-x-1" />
              </button>
            </li>
          ))}
          {isOwner && (
            <li>
              <button type="button" onClick={() => router.push("/inscription")} className="flex w-full items-center gap-4 rounded-md border border-dashed border-outline p-4 text-left transition-app hover:bg-surface-low">
                <span className="flex size-12 items-center justify-center rounded bg-surface-high">
                  <Plus className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold">{m.organization.create}</span>
                  <span className="block text-body-md text-on-surface-variant">{m.organization.createHint}</span>
                </span>
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
