"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Agency, Organization, Membership, Role, User } from "@/lib/domain/types";
import { getDb, initDb, useDb } from "@/lib/mock/db";
import { lockPartition, partitionKey } from "@/lib/sync/queue";
import { isOnline } from "@/lib/sync/network";
import { scopeAgencyIds, type Ctx } from "@/lib/mock/server";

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
  /** Second temps de la sélection : l'agence de travail. Renvoie l'adresse d'arrivée. */
  selectAgency: (agencyId: string) => string;
}

const KEY = "farman:session";
const FAIL_KEY = "farman:loginFailures";
const LAST_ORGANIZATION = "farman:lastOrganization";
const LAST_AGENCY = "farman:lastAgency";
const SessionContext = createContext<SessionCtx | null>(null);

/**
 * Agences où l'utilisateur peut travailler (sélection en deux temps, comme /api/auth/select-context) :
 * toutes les agences actives pour le business owner, celles qu'il dirige pour un responsable (3.3).
 */
export function accessibleAgencies(userId: string, organizationId: string | null): Agency[] {
  if (!organizationId) return [];
  const db = getDb();
  const role = db.memberships.find((m) => m.userId === userId && m.organizationId === organizationId && m.active)?.role;
  const active = db.agencies.filter((a) => a.organizationId === organizationId && a.status === "active");
  const ids = role === "agency_manager" ? new Set(scopeAgencyIds(db, userId, organizationId)) : null;
  return active.filter((a) => !ids || ids.has(a.id)).sort((a, b) => Number(b.isHeadquarter) - Number(a.isHeadquarter) || a.name.localeCompare(b.name, "fr"));
}

/** Le business owner a une vue globale de l'organisation : il ne choisit pas d'agence de travail. */
export function isOwnerOf(userId: string, organizationId: string | null): boolean {
  return !!organizationId && getDb().memberships.some((m) => m.userId === userId && m.organizationId === organizationId && m.active && m.role === "business_owner");
}

/**
 * Agence retenue par défaut : la dernière utilisée si elle reste accessible, sinon le siège ou la première accessible.
 * Pour le business owner, toujours le siège (contexte de l'organisation, comme un appel sans X-Agency-Id).
 */
export function defaultAgencyOf(organizationId: string | null, userId?: string): string | null {
  if (!organizationId) return null;
  if (!userId || isOwnerOf(userId, organizationId)) {
    const agencies = getDb().agencies.filter((a) => a.organizationId === organizationId && a.status === "active");
    return (agencies.find((a) => a.isHeadquarter) ?? agencies[0])?.id ?? null;
  }
  const list = accessibleAgencies(userId, organizationId);
  const last = typeof window === "undefined" ? null : window.localStorage.getItem(`${LAST_AGENCY}:${userId}:${organizationId}`);
  return (list.find((a) => a.id === last) ?? list[0])?.id ?? null;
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

/** Après le choix de l'organisation : choix de l'agence s'il y en a plusieurs, sinon l'arrivée habituelle. */
export function afterOrganizationChoice(userId: string, organizationId: string): string {
  const landing = landingFor(userId, organizationId);
  const status = getDb().organizations.find((o) => o.id === organizationId)?.status;
  if (status !== "active" || landing === "/organisation" || isOwnerOf(userId, organizationId)) return landing;
  return accessibleAgencies(userId, organizationId).length > 1 ? "/organisation/agence" : landing;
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
          setSession({ ...s, organizationId, agencyId: s.agencyId ?? defaultAgencyOf(organizationId, s.userId) });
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
      const candidate = organization && session.agencyId ? db.agencies.find((a) => a.id === session.agencyId && a.organizationId === organization.id && a.status === "active") : undefined;
      // Un responsable qui ne dirige plus cette agence la perd aussitôt (3.3).
      const agency = candidate && membership?.role === "agency_manager" && !scopeAgencyIds(db, session.userId, candidate.organizationId).includes(candidate.id) ? undefined : candidate;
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
      persist({ userId: user.id, organizationId, agencyId: defaultAgencyOf(organizationId, user.id), remember });
      void last;
      return { ok: true, next: organizationId ? afterOrganizationChoice(user.id, organizationId) : landingFor(user.id, organizationId) };
    },
    [persist],
  );

  const loginAs = useCallback(
    (userId: string) => {
      const memberships = getDb().memberships.filter((m) => m.userId === userId && m.active);
      const organizationId = memberships.length === 1 ? memberships[0].organizationId : null;
      persist({ userId, organizationId, agencyId: defaultAgencyOf(organizationId, userId), remember: true });
      return organizationId ? afterOrganizationChoice(userId, organizationId) : landingFor(userId, organizationId);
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
      persist({ ...session, organizationId, agencyId: defaultAgencyOf(organizationId, session.userId) });
      return afterOrganizationChoice(session.userId, organizationId);
    },
    [persist, session],
  );

  const selectAgency = useCallback(
    (agencyId: string) => {
      if (!session?.organizationId) return "/organisation";
      if (isOwnerOf(session.userId, session.organizationId)) return landingFor(session.userId, session.organizationId);
      if (!accessibleAgencies(session.userId, session.organizationId).some((a) => a.id === agencyId)) return "/organisation/agence";
      if (session.agencyId && session.agencyId !== agencyId) lockPartition(partitionKey(session.organizationId, session.agencyId, session.userId));
      window.localStorage.setItem(`${LAST_AGENCY}:${session.userId}:${session.organizationId}`, agencyId);
      persist({ ...session, agencyId });
      return landingFor(session.userId, session.organizationId);
    },
    [persist, session],
  );

  // L'agence de travail (X-Agency-Id) : celle de la session tant qu'elle reste accessible, sinon l'agence par défaut.
  // Le business owner reste au niveau de l'organisation : son contexte technique est le siège.
  const ownerView = resolved?.membership?.role === "business_owner";
  const agencyId = (ownerView ? undefined : resolved?.agency?.id) ?? (session?.organizationId ? defaultAgencyOf(session.organizationId, session.userId) : null);
  const ctx = useMemo<Ctx>(
    () => ({ userId: session?.userId ?? null, organizationId: session?.organizationId ?? null, agencyId }),
    [session, agencyId],
  );

  const value = useMemo<SessionCtx>(() => {
    const user = resolved?.user;
    const role: SessionCtx["role"] = user?.platformRole === "superadmin" ? "superadmin" : (resolved?.membership?.role ?? null);
    return {
      ready,
      session,
      user,
      organization: resolved?.organization,
      // Pas d'agence de travail affichée pour le business owner : sa vue couvre toute l'organisation.
      agency: role === "business_owner" ? undefined : resolved?.agency,
      membership: resolved?.membership,
      role,
      ctx,
      login,
      loginAs,
      logout,
      selectOrganization,
      selectAgency,
    };
  }, [ready, session, resolved, ctx, login, loginAs, logout, selectOrganization, selectAgency]);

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
