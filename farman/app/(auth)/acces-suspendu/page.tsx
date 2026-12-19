"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Archive, PauseCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { landingFor, statusLanding, useSession } from "@/lib/session";
import { useDb } from "@/lib/mock/db";

export default function SuspendedPage() {
  const { m } = useT(auth);
  const s = m.suspended;
  const { session, organization, logout } = useSession();
  const router = useRouter();
  const multi = useDb((db) => db.memberships.filter((x) => x.userId === session?.userId && x.active).length > 1, [session?.userId]);
  // Motif de la dernière décision (suspension ou fermeture), montré au membre.
  const last = useDb(
    (db) => db.organizationStatusChanges.filter((x) => x.organizationId === organization?.id && x.reason).sort((a, b) => b.at.localeCompare(a.at))[0],
    [organization?.id],
  );
  const closed = organization?.status === "closed";

  // Réactivation : retour automatique dans l'organisation. Un autre statut renvoie vers son propre écran.
  useEffect(() => {
    if (!session || !organization) return;
    const target = statusLanding(organization.status);
    if (target !== "/acces-suspendu") router.replace(target ?? landingFor(session.userId, organization.id));
  }, [organization, session, router]);

  return (
    <div className="text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-warning-container text-on-warning-container">
        {closed ? <Archive className="size-8" /> : <PauseCircle className="size-8" />}
      </span>
      <h1 className="mt-6 font-serif text-[2.2rem] font-bold leading-tight">{closed ? s.closedTitle : s.title}</h1>
      {organization && <p className="mt-2 font-mono text-body-md text-on-surface-variant">{organization.name}</p>}
      <p className="mt-4 text-body-lg text-on-surface-variant">{closed ? s.closedLead : s.lead}</p>
      {last && (
        <p className="mt-4 rounded-md border border-outline-variant px-4 py-3 text-left text-body-md">
          <span className="font-semibold">{s.reason} · </span>« {last.reason} »
        </p>
      )}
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
