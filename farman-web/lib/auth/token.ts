import type { Role, UUID } from "@/lib/domain/types"

/**
 * Jeton factice de même forme que le futur JWT (CdC §5.2) :
 * `header.payload.signature` en base64url. La signature est fictive :
 * en phase 2, le jeton viendra du service d'authentification Yowyob
 * et l'interface n'aura pas à changer.
 */
export interface TokenClaims {
  /** Identifiant de l'utilisateur. */
  sub: UUID
  role: Role
  /** Ferme active ; absente pour le super-administrateur. */
  farmId?: UUID
  /** Enclos affectés (superviseur), héritage des lignes déjà résolu. */
  penIds?: UUID[]
  iat: number
  exp: number
}

function b64url(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let bin = ""
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromB64url(input: string): string {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4))
  const bin = atob(input.replace(/-/g, "+").replace(/_/g, "/") + pad)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** Durée de validité hors ligne par défaut : 7 jours (paramétrable, CdC §4.2.1). */
export const OFFLINE_SESSION_SECONDS = 7 * 24 * 3600

export function signMockToken(claims: Omit<TokenClaims, "iat" | "exp">, ttlSeconds = OFFLINE_SESSION_SECONDS): string {
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: "none", typ: "JWT", kid: "farman-mock" }))
  const payload = b64url(JSON.stringify({ ...claims, iat: now, exp: now + ttlSeconds }))
  return `${header}.${payload}.mock-signature`
}

export function decodeToken(token: string): TokenClaims | null {
  const parts = token.split(".")
  if (parts.length !== 3) return null
  try {
    return JSON.parse(fromB64url(parts[1])) as TokenClaims
  } catch {
    return null
  }
}

export function isExpired(claims: TokenClaims, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  return claims.exp <= nowSeconds
}
