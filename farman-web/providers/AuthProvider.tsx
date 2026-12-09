"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { decodeToken, isExpired, type TokenClaims } from "@/lib/auth/token"
import type { Farm, Role, User, UUID } from "@/lib/domain/types"
import { services, ServiceError, type FarmChoice } from "@/lib/services"

/**
 * Session simulée (TR-01). Le jeton est conservé localement pour permettre
 * la saisie hors ligne pendant sa durée de validité (CdC §4.2.1).
 */

interface Session {
  token: string
  claims: TokenClaims
  user: User
  farm?: Farm
  /** Fermes accessibles, pour changer de ferme sans se reconnecter. */
  farms: FarmChoice[]
}

/** Étape intermédiaire : identifiants validés, ferme pas encore choisie. */
interface PendingLogin {
  user: User
  farms: FarmChoice[]
}

type Status = "loading" | "anonymous" | "authenticated"

export type LoginOutcome =
  | { kind: "redirect"; to: string }
  | { kind: "choose-farm" }
  | { kind: "suspended"; farm: Farm }

interface AuthValue {
  status: Status
  session: Session | null
  pending: PendingLogin | null
  login: (identifier: string, password: string) => Promise<LoginOutcome>
  chooseFarm: (farmId: UUID) => Promise<LoginOutcome>
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

const SESSION_KEY = "farman.session"
const PENDING_KEY = "farman.pending-login"

export function homeFor(role: Role): string {
  switch (role) {
    case "owner":
      return "/proprietaire"
    case "supervisor":
      return "/superviseur"
    case "superadmin":
      return "/admin"
  }
}

function load<T>(storage: () => Storage, key: string): T | null {
  try {
    const raw = storage().getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function save(storage: () => Storage, key: string, value: unknown | null) {
  try {
    if (value === null) storage().removeItem(key)
    else storage().setItem(key, JSON.stringify(value))
  } catch {
    /* stockage indisponible (navigation privée) : session non persistée */
  }
}

const local = () => localStorage
const sessionStore = () => sessionStorage

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("loading")
  const [session, setSession] = useState<Session | null>(null)
  const [pending, setPending] = useState<PendingLogin | null>(null)

  useEffect(() => {
    const stored = load<Session>(local, SESSION_KEY)
    const claims = stored ? decodeToken(stored.token) : null
    const valid = stored && claims && !isExpired(claims)
    if (!valid) save(local, SESSION_KEY, null)
    // Lecture unique du stockage après hydratation.
    /* eslint-disable react-hooks/set-state-in-effect */
    setSession(valid ? { ...stored, claims, farms: stored.farms ?? [] } : null)
    setPending(load<PendingLogin>(sessionStore, PENDING_KEY))
    setStatus(valid ? "authenticated" : "anonymous")
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const open = useCallback(async (token: string, user: User, farms: FarmChoice[], farm?: Farm) => {
    const claims = decodeToken(token)!
    const next: Session = { token, claims, user, farm, farms }
    save(local, SESSION_KEY, next)
    save(sessionStore, PENDING_KEY, null)
    setSession(next)
    setPending(null)
    setStatus("authenticated")
    return homeFor(claims.role)
  }, [])

  const enterFarm = useCallback(
    async (user: User, farms: FarmChoice[], choice: FarmChoice): Promise<LoginOutcome> => {
      if (choice.farm.status === "suspended") return { kind: "suspended", farm: choice.farm }
      const token = await services.auth.selectFarm(user.id, choice.farm.id)
      return { kind: "redirect", to: await open(token, user, farms, choice.farm) }
    },
    [open],
  )

  const login = useCallback(
    async (identifier: string, password: string): Promise<LoginOutcome> => {
      const result = await services.auth.login(identifier, password)
      if (result.isSuperadmin) {
        const token = await services.auth.superadminToken(result.user.id)
        return { kind: "redirect", to: await open(token, result.user, []) }
      }
      if (result.farms.length === 1) return enterFarm(result.user, result.farms, result.farms[0])
      const p = { user: result.user, farms: result.farms }
      save(sessionStore, PENDING_KEY, p)
      setPending(p)
      return { kind: "choose-farm" }
    },
    [enterFarm, open],
  )

  const chooseFarm = useCallback(
    async (farmId: UUID): Promise<LoginOutcome> => {
      // Connexion en cours, ou changement de ferme depuis une session ouverte.
      const source = pending ?? (session ? { user: session.user, farms: session.farms } : null)
      if (!source) throw new ServiceError("unauthorized", "Aucune connexion en cours.")
      const choice = source.farms.find((f) => f.farm.id === farmId)
      if (!choice) throw new ServiceError("forbidden", "Ferme non autorisée.")
      return enterFarm(source.user, source.farms, choice)
    },
    [enterFarm, pending, session],
  )

  const logout = useCallback(() => {
    save(local, SESSION_KEY, null)
    save(sessionStore, PENDING_KEY, null)
    setSession(null)
    setPending(null)
    setStatus("anonymous")
  }, [])

  const value = useMemo(
    () => ({ status, session, pending, login, chooseFarm, logout }),
    [status, session, pending, login, chooseFarm, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>")
  return ctx
}

/** Session garantie (à utiliser sous un garde de rôle). */
export function useSession(): Session {
  const { session } = useAuth()
  if (!session) throw new Error("Session absente : composant hors garde de rôle")
  return session
}
