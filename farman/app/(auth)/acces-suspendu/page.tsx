"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PauseCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { landingFor, useSession } from "@/lib/session";
import { useDb } from "@/lib/mock/db";

export default function SuspendedPage() {
  const { m } = useT(auth);
  const s = m.suspended;
  const { session, organization, logout } = useSession();
  const router = useRouter();
  const multi = useDb((db) => db.memberships.filter((x) => x.userId === session?.userId && x.active).length > 1, [session?.userId]);

  // Reactivation: automatic return to the organization.
  useEffect(() => {
    if (session && organization && organization.status === "active") router.replace(landingFor(session.userId, organization.id));
  }, [organization, session, router]);

  return (
    <div className="text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-warning-container text-on-warning-container">
        <PauseCircle className="size-8" />
      </span>
      <h1 className="mt-6 font-serif text-[2.2rem] font-bold leading-tight">{s.title}</h1>
      {organization && <p className="mt-2 font-mono text-body-md text-on-surface-variant">{organization.name}</p>}
      <p className="mt-4 text-body-lg text-on-surface-variant">{s.lead}</p>
      <p className="mt-4 rounded-md bg-surface-low px-4 py-3 text-body-md">{s.pending}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button href="/contact" variant="secondary">
          {s.contact}
        </Button>
        {multi && (
          <Button href="/organisation" variant="secondary">
            {s.other}
          </Button>
        )}
        <Button
          onClick={() => {
            logout();
            router.push("/connexion");
          }}
        >
          {s.logout}
        </Button>
      </div>
    </div>
  );
}
