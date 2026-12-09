"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Farm, Membership, Role, User } from "@/lib/domain/types";
import { getDb, initDb, useDb } from "@/lib/mock/db";
import { lockPartition, partitionKey } from "@/lib/sync/queue";
import { isOnline } from "@/lib/sync/network";
import type { Ctx } from "@/lib/mock/server";

interface StoredSession {
  userId: string;
  farmId: string | null;
  remember: boolean;
}

export type LoginError = "invalid" | "locked" | "offline";

interface SessionCtx {
  ready: boolean;
  session: StoredSession | null;
  user?: User;
  farm?: Farm;
  membership?: Membership;
  role: Role | "superadmin" | null;
  ctx: Ctx;
  login: (identifier: string, password: string, remember: boolean) => Promise<{ ok: true; next: string } | { ok: false; error: LoginError; retryIn?: number }>;
  loginAs: (userId: string) => string;
  logout: () => void;
  selectFarm: (farmId: string) => string;
}

const KEY = "farman:session";
const FAIL_KEY = "farman:loginFailures";
const LAST_FARM = "farman:lastFarm";
const SessionContext = createContext<SessionCtx | null>(null);

/** Where a user lands after authentication (TR-01 step 4). */
export function landingFor(userId: string, farmId: string | null): string {
  const db = getDb();
  const user = db.users.find((u) => u.id === userId)!;
  if (user.platformRole === "superadmin") return "/admin";
  const memberships = db.memberships.filter((m) => m.userId === userId && m.active);
  if (!farmId) {
    if (memberships.length === 1) return landingFor(userId, memberships[0].farmId);
    return "/ferme";
  }
  const farm = db.farms.find((f) => f.id === farmId);
  if (farm?.status === "suspended") return "/acces-suspendu";
  const m = memberships.find((x) => x.farmId === farmId);
  if (!m) return "/ferme";
  return m.role === "owner" ? "/proprietaire/tableau-de-bord" : "/superviseur";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<StoredSession | null>(null);

  useEffect(() => {
    void initDb().then(() => {
      try {
        const raw = window.localStorage.getItem(KEY) ?? window.sessionStorage.getItem(KEY);
        const s = raw ? (JSON.parse(raw) as StoredSession) : null;
        if (s && getDb().users.some((u) => u.id === s.userId)) setSession(s);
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
      const farm = session.farmId ? db.farms.find((f) => f.id === session.farmId) : undefined;
      const membership = farm ? db.memberships.find((m) => m.userId === session.userId && m.farmId === farm.id && m.active) : undefined;
      return { user, farm, membership };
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
      const last = window.localStorage.getItem(`${LAST_FARM}:${user.id}`);
      const farmId = memberships.length === 1 ? memberships[0].farmId : null;
      persist({ userId: user.id, farmId, remember });
      void last;
      return { ok: true, next: landingFor(user.id, farmId) };
    },
    [persist],
  );

  const loginAs = useCallback(
    (userId: string) => {
      const memberships = getDb().memberships.filter((m) => m.userId === userId && m.active);
      const farmId = memberships.length === 1 ? memberships[0].farmId : null;
      persist({ userId, farmId, remember: true });
      return landingFor(userId, farmId);
    },
    [persist],
  );

  const logout = useCallback(() => {
    if (session?.farmId) lockPartition(partitionKey(session.farmId, session.userId));
    persist(null);
  }, [persist, session]);

  const selectFarm = useCallback(
    (farmId: string) => {
      if (!session) return "/connexion";
      if (session.farmId) lockPartition(partitionKey(session.farmId, session.userId));
      window.localStorage.setItem(`${LAST_FARM}:${session.userId}`, farmId);
      persist({ ...session, farmId });
      return landingFor(session.userId, farmId);
    },
    [persist, session],
  );

  const ctx = useMemo<Ctx>(() => ({ userId: session?.userId ?? null, farmId: session?.farmId ?? null }), [session]);

  const value = useMemo<SessionCtx>(() => {
    const user = resolved?.user;
    const role: SessionCtx["role"] = user?.platformRole === "superadmin" ? "superadmin" : (resolved?.membership?.role ?? null);
    return {
      ready,
      session,
      user,
      farm: resolved?.farm,
      membership: resolved?.membership,
      role,
      ctx,
      login,
      loginAs,
      logout,
      selectFarm,
    };
  }, [ready, session, resolved, ctx, login, loginAs, logout, selectFarm]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const c = useContext(SessionContext);
  if (!c) throw new Error("SessionProvider missing");
  return c;
}

export function lastFarmOf(userId: string) {
  return typeof window === "undefined" ? null : window.localStorage.getItem(`${LAST_FARM}:${userId}`);
}
