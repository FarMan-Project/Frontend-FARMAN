"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession, landingFor } from "@/lib/session";
import { DeniedState, PageSkeleton } from "@/components/ui/States";

type Allowed = "business_owner" | "agency_manager" | "superadmin" | "any";

/** Client guard for authenticated spaces. Server-side checks live in the simulated API (R1). */
export function RouteGuard({ allow, children }: { allow: Allowed[]; children: ReactNode }) {
  const { ready, session, role, organization, user } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const needsOrganization = !allow.includes("superadmin") && !allow.includes("any");
  const redirect =
    !ready
      ? null
      : !session || !user
        ? `/connexion?next=${encodeURIComponent(pathname)}`
        : needsOrganization && user.platformRole !== "superadmin" && !session.organizationId
          ? "/organisation"
          : needsOrganization && organization?.status === "suspended"
            ? "/acces-suspendu"
            : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (!ready || redirect) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <PageSkeleton />
      </div>
    );
  }
  const ok = allow.includes("any") || (role !== null && allow.includes(role));
  if (!ok) return <DeniedState homeHref={session && user ? landingFor(user.id, session.organizationId) : "/"} />;
  return <>{children}</>;
}
