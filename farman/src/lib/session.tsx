"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Agency, Organization, Membership, Role, User } from "@/lib/domain/types";
import { getDb, initDb, useDb } from "@/lib/mock/db";
import { lockPartition, partitionKey } from "@/lib/sync/queue";
import { isOnline } from "@/lib/sync/network";
import type { Ctx } from "@/lib/mock/server";

interface StoredSession {
  userId: string;
  organizationId: string | null;
  /** Agence courante de l'organisation (siège par défaut). */
  agencyId: string | null;
  remember: boolean;
}

export type LoginError = "invalid" | "locked" | "offline";

interface SessionCtx {
  ready: boolean;
  session: StoredSession | null;
  user?: User;
  organization?: Organization;
  agency?: Agency;
  membership?: Membership;
  role: Role | "superadmin" | null;
  ctx: Ctx;
  login: (identifier: string, password: string, remember: boolean) => Promise<{ ok: true; next: string } | { ok: false; error: LoginError; retryIn?: number }>;
  loginAs: (userId: string) => string;
  logout: () => void;
  selectOrganization: (organizationId: string) => string;
}

const KEY = "farman:session";
const FAIL_KEY = "farman:loginFailures";
const LAST_ORGANIZATION = "farman:lastOrganization";
const SessionContext = createContext<SessionCtx | null>(null);

/**
 * Agence retenue à la sélection d'une organisation : le siège, ou à défaut la première agence active.
 * Le choix entre plusieurs agences arrive en phase 3 (PLAN-V2.md).
 */
export function defaultAgencyOf(organizationId: string | null): string | null {
  if (!organizationId) return null;
  const agencies = getDb().agencies.filter((a) => a.organizationId === organizationId && a.active);
  return (agencies.find((a) => a.isHeadquarter) ?? agencies[0])?.id ?? null;
}

/** Écran d'attente imposé par le statut de l'organisation (phase 2), ou null si elle est active. */
export function statusLanding(status: Organization["status"] | undefined): string | null {
  if (status === "pending" || status === "rejected") return "/demande";
  if (status === "suspended" || status === "closed") return "/acces-suspendu";
  return null;
}

/** Where a user lands after authentication (TR-01 step 4). */
export function landingFor(userId: string, organizationId: string | null): string {
  const db = getDb();
  const user = db.users.find((u) => u.id === userId)!;
  if (user.platformRole === "superadmin") return "/admin";
  const memberships = db.memberships.filter((m) => m.userId === userId && m.active);
  if (!organizationId) {
    if (memberships.length === 1) return landingFor(userId, memberships[0].organizationId);
    return "/organisation";
  }
  const organization = db.organizations.find((f) => f.id === organizationId);
  const blocked = statusLanding(organization?.status);
  if (blocked) return blocked;
  const m = memberships.find((x) => x.organizationId === organizationId);
  if (!m) return "/organisation";
  return m.role === "business_owner" ? "/proprietaire/tableau-de-bord" : "/agence";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);

  useEffect(() => {
    void initDb().then(() => {
      try {
        const raw = window.localStorage.getItem(KEY) ?? window.sessionStorage.getItem(KEY);
        const s = raw ? (JSON.parse(raw) as StoredSession) : null;
        if (s && getDb().users.some((u) => u.id === s.userId)) {
          const organizationId = s.organizationId ?? null;
          setSession({ ...s, organizationId, agencyId: s.agencyId ?? defaultAgencyOf(organizationId) });
        }
      } catch {
        /* ignore malformed session */
      }
      setReady(true);
    });
  }, []);

  const persist = useCallback((s: StoredSession | null) => {
    setSession(s);
    window.localStorage.removeItem(KEY);
    window.sessionStorage.removeItem(KEY);
    if (s) (s.remember ? window.localStorage : window.sessionStorage).setItem(KEY, JSON.stringify(s));
  }, []);

  const resolved = useDb(
    (db) => {
      if (!session) return {};
      const user = db.users.find((u) => u.id === session.userId);
      const organization = session.organizationId ? db.organizations.find((f) => f.id === session.organizationId) : undefined;
      const membership = organization ? db.memberships.find((m) => m.userId === session.userId && m.organizationId === organization.id && m.active) : undefined;
      const agency = organization && session.agencyId ? db.agencies.find((a) => a.id === session.agencyId && a.organizationId === organization.id) : undefined;
      return { user, organization, membership, agency };
    },
    [session],
  );

  const login = useCallback<SessionCtx["login"]>(
    async (identifier, password, remember) => {
      const fails = JSON.parse(window.localStorage.getItem(FAIL_KEY) ?? '{"n":0,"until":0}') as { n: number; until: number };
      if (fails.until > Date.now()) return { ok: false, error: "locked", retryIn: Math.ceil((fails.until - Date.now()) / 1000) };
      if (!isOnline()) return { ok: false, error: "offline" };
      await new Promise((r) => setTimeout(r, 450));
      await initDb();
      const id = identifier.trim().toLowerCase().replace(/\s+/g, "");
      const user = getDb().users.find((u) => u.email.toLowerCase() === id || u.phone.replace(/\s+/g, "") === id);
      if (!user || user.password !== password) {
        const n = fails.n + 1;
        window.localStorage.setItem(FAIL_KEY, JSON.stringify({ n: n >= 5 ? 0 : n, until: n >= 5 ? Date.now() + 60000 : 0 }));
        return n >= 5 ? { ok: false, error: "locked", retryIn: 60 } : { ok: false, error: "invalid" };
      }
      window.localStorage.removeItem(FAIL_KEY);
      const memberships = getDb().memberships.filter((m) => m.userId === user.id && m.active);
      const last = window.localStorage.getItem(`${LAST_ORGANIZATION}:${user.id}`);
      const organizationId = memberships.length === 1 ? memberships[0].organizationId : null;
      persist({ userId: user.id, organizationId, agencyId: defaultAgencyOf(organizationId), remember });
      void last;
      return { ok: true, next: landingFor(user.id, organizationId) };
    },
    [persist],
  );

  const loginAs = useCallback(
    (userId: string) => {
      const memberships = getDb().memberships.filter((m) => m.userId === userId && m.active);
      const organizationId = memberships.length === 1 ? memberships[0].organizationId : null;
      persist({ userId, organizationId, agencyId: defaultAgencyOf(organizationId), remember: true });
      return landingFor(userId, organizationId);
    },
    [persist],
  );

  const logout = useCallback(() => {
    if (session?.organizationId && session.agencyId) lockPartition(partitionKey(session.organizationId, session.agencyId, session.userId));
    persist(null);
  }, [persist, session]);

  const selectOrganization = useCallback(
    (organizationId: string) => {
      if (!session) return "/connexion";
      if (session.organizationId && session.agencyId) lockPartition(partitionKey(session.organizationId, session.agencyId, session.userId));
      window.localStorage.setItem(`${LAST_ORGANIZATION}:${session.userId}`, organizationId);
      persist({ ...session, organizationId, agencyId: defaultAgencyOf(organizationId) });
      return landingFor(session.userId, organizationId);
    },
    [persist, session],
  );

  const ctx = useMemo<Ctx>(
    () => ({ userId: session?.userId ?? null, organizationId: session?.organizationId ?? null, agencyId: session?.agencyId ?? null }),
    [session],
  );

  const value = useMemo<SessionCtx>(() => {
    const user = resolved?.user;
    const role: SessionCtx["role"] = user?.platformRole === "superadmin" ? "superadmin" : (resolved?.membership?.role ?? null);
    return {
      ready,
      session,
      user,
      organization: resolved?.organization,
      agency: resolved?.agency,
      membership: resolved?.membership,
      role,
      ctx,
      login,
      loginAs,
      logout,
      selectOrganization,
    };
  }, [ready, session, resolved, ctx, login, loginAs, logout, selectOrganization]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const c = useContext(SessionContext);
  if (!c) throw new Error("SessionProvider missing");
  return c;
}

export function lastOrganizationOf(userId: string) {
  return typeof window === "undefined" ? null : window.localStorage.getItem(`${LAST_ORGANIZATION}:${userId}`);
}
