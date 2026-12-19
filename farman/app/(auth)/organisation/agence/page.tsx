"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight, Building2, Clock, Warehouse } from "lucide-react";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { useDb } from "@/lib/mock/db";
import { accessibleAgencies, useSession } from "@/lib/session";

/** Second temps de la sélection (organisation, puis agence), comme /api/auth/select-context du Kernel. */
export default function AgencyChooserPage() {
  const { m } = useT(org);
  const { ready, session, organization, agency, role, selectAgency } = useSession();
  const router = useRouter();
  const agencies = useDb(() => (session?.organizationId ? accessibleAgencies(session.userId, session.organizationId) : []), [session?.userId, session?.organizationId]);

  useEffect(() => {
    if (!ready) return;
    if (!session) router.replace("/connexion?next=/organisation");
    else if (!session.organizationId) router.replace("/organisation");
    // Le business owner a une vue globale de l'organisation : pas de choix d'agence.
    else if (role === "business_owner") router.replace("/proprietaire/tableau-de-bord");
    else if (agencies?.length === 1) router.replace(selectAgency(agencies[0].id));
  }, [ready, session, role, agencies, router, selectAgency]);

  if (!ready || !session?.organizationId || role === "business_owner" || !agencies || agencies.length <= 1) return <Skeleton className="h-80" />;

  return (
    <div>
      <p className="text-label-md font-semibold uppercase tracking-[0.16em] text-on-surface-variant">{organization?.name}</p>
      <h1 className="mt-1 font-serif text-[2.4rem] font-bold leading-tight">{m.picker.title}</h1>
      <p className="mt-2 text-body-lg text-on-surface-variant">{m.picker.lead}</p>
      <ul className="mt-8 space-y-3">
        {agencies.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              onClick={() => router.push(selectAgency(a.id))}
              className={cn("group flex w-full items-center gap-4 rounded-md border bg-surface-lowest p-4 text-left transition-app hover:border-primary", a.id === agency?.id ? "border-primary" : "border-outline-variant")}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded bg-tertiary-container text-on-tertiary-container">
                {a.agencyType === "depot" ? <Warehouse className="size-5" /> : <Building2 className="size-5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-headline-sm">{a.name}</span>
                <span className="block text-body-md text-on-surface-variant">
                  {m.agencies.types[a.agencyType]} · {a.city}
                  {a.isHeadquarter && ` · ${m.agencies.headquarter}`}
                </span>
                {a.id === agency?.id && (
                  <span className="mt-1 inline-flex items-center gap-1 text-label-sm font-semibold text-primary">
                    <Clock className="size-3.5" /> {m.picker.last}
                  </span>
                )}
              </span>
              <ArrowRight className="size-5 text-on-surface-variant transition-transform group-hover:translate-x-1" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
