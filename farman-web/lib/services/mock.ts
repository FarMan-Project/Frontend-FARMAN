import * as seed from "@/lib/mock/seed"
import { signMockToken } from "@/lib/auth/token"
import type { Assignment, Batch, Pen, UUID } from "@/lib/domain/types"
import { ServiceError, type BatchView, type Ctx, type Services } from "./types"

/**
 * Implémentation simulée des services. Elle applique les mêmes règles que
 * le futur serveur, pour que l'interface soit déjà conforme :
 *  - R1 : la ferme vient du jeton, jamais d'un paramètre ; refus par défaut ;
 *  - R4 : aucun montant n'est renvoyé au superviseur ;
 *  - périmètre : un superviseur ne voit que ses enclos.
 */

/** Mot de passe commun des comptes de démonstration (CdC §5.2). */
export const DEMO_PASSWORD = "demo1234"

/** Latence simulée pour exercer les écrans squelettes. */
const LATENCY_MS = 220
const delay = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), LATENCY_MS))

/** Limitation des tentatives de connexion (CdC §4.2.1). */
const MAX_ATTEMPTS = 5
const LOCK_MS = 5 * 60_000
const attempts = new Map<string, { count: number; lockedUntil?: number }>()

function requireFarm(ctx: Ctx): UUID {
  if (ctx.role === "superadmin" || !ctx.farmId) {
    throw new ServiceError("forbidden", "Aucune donnée d'élevage pour ce rôle.")
  }
  const farm = seed.farms.find((f) => f.id === ctx.farmId)
  if (!farm) throw new ServiceError("not_found", "Ferme introuvable.")
  if (farm.status === "suspended") throw new ServiceError("suspended", "Ferme suspendue.")
  return farm.id
}

function requireRole(ctx: Ctx, ...roles: Ctx["role"][]) {
  if (!roles.includes(ctx.role)) throw new ServiceError("forbidden", "Action non autorisée pour ce rôle.")
}

function activeAssignments(userId: UUID, farmId: UUID, today = new Date().toISOString().slice(0, 10)): Assignment[] {
  return seed.assignments.filter(
    (a) => a.userId === userId && a.farmId === farmId && a.validFrom <= today && (!a.validTo || a.validTo >= today),
  )
}

/** Résout les enclos d'un superviseur (l'affectation à une ligne couvre ses enclos, FM-018). */
export function resolvePenIds(userId: UUID, farmId: UUID): UUID[] {
  const ids = new Set<UUID>()
  for (const a of activeAssignments(userId, farmId)) {
    if (a.scope.kind === "pen") ids.add(a.scope.penId)
    else {
      const lineId = a.scope.lineId
      seed.pens.filter((p) => p.lineId === lineId).forEach((p) => ids.add(p.id))
    }
  }
  return [...ids]
}

function scopePens(ctx: Ctx, pens: Pen[]): Pen[] {
  if (ctx.role === "owner") return pens
  const allowed = new Set(ctx.penIds ?? [])
  return pens.filter((p) => allowed.has(p.id))
}

function stripMoney(ctx: Ctx, batch: Batch): BatchView {
  if (ctx.role === "owner") return batch
  // R4 : retrait des montants côté « serveur », pas seulement masqués à l'écran.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { cumulativeCost, cumulativeRevenue, ...rest } = batch
  const origin = rest.origin.kind === "purchase" ? { ...rest.origin, unitCost: undefined } : rest.origin
  return { ...rest, origin }
}

export const mockServices: Services = {
  auth: {
    async login(identifier, password) {
      const key = identifier.trim().toLowerCase()
      const state = attempts.get(key) ?? { count: 0 }
      if (state.lockedUntil && state.lockedUntil > Date.now()) {
        throw new ServiceError("unauthorized", `locked:${Math.ceil((state.lockedUntil - Date.now()) / 60_000)}`)
      }
      const user = seed.users.find(
        (u) => u.email?.toLowerCase() === key || u.phone?.replace(/\s/g, "") === key.replace(/\s/g, ""),
      )
      if (!user || password !== DEMO_PASSWORD) {
        state.count += 1
        if (state.count >= MAX_ATTEMPTS) state.lockedUntil = Date.now() + LOCK_MS
        attempts.set(key, state)
        // Même message que le compte existe ou non (TR-01).
        await delay(null)
        throw new ServiceError("unauthorized", "invalid")
      }
      attempts.delete(key)
      const isSuperadmin = user.id === "usr-admin"
      const farms = seed.memberships
        .filter((m) => m.userId === user.id && m.active)
        .map((m) => ({ farm: seed.farms.find((f) => f.id === m.farmId)!, role: m.role }))
      return delay({ user, isSuperadmin, farms })
    },

    async selectFarm(userId, farmId) {
      const m = seed.memberships.find((x) => x.userId === userId && x.farmId === farmId && x.active)
      if (!m) throw new ServiceError("forbidden", "Vous n'êtes pas membre de cette ferme.")
      const farm = seed.farms.find((f) => f.id === farmId)!
      if (farm.status === "suspended") throw new ServiceError("suspended", farm.suspensionReason ?? "")
      const penIds = m.role === "supervisor" ? resolvePenIds(userId, farmId) : undefined
      return delay(signMockToken({ sub: userId, role: m.role, farmId, penIds }))
    },

    async superadminToken(userId) {
      if (userId !== "usr-admin") throw new ServiceError("forbidden", "Compte non administrateur.")
      return delay(signMockToken({ sub: userId, role: "superadmin" }))
    },

    async me(ctx) {
      const user = seed.users.find((u) => u.id === ctx.sub)
      if (!user) throw new ServiceError("unauthorized", "Session invalide.")
      return delay(user)
    },
  },

  farm: {
    async current(ctx) {
      const id = requireFarm(ctx)
      return delay(seed.farms.find((f) => f.id === id)!)
    },
    async lines(ctx) {
      const id = requireFarm(ctx)
      const lines = seed.lines.filter((l) => l.farmId === id)
      if (ctx.role === "owner") return delay(lines)
      const visible = new Set(scopePens(ctx, seed.pens).map((p) => p.lineId))
      return delay(lines.filter((l) => visible.has(l.id)))
    },
    async pens(ctx) {
      const id = requireFarm(ctx)
      return delay(scopePens(ctx, seed.pens.filter((p) => p.farmId === id)))
    },
  },

  batches: {
    async list(ctx) {
      const id = requireFarm(ctx)
      const pens = new Set(scopePens(ctx, seed.pens).map((p) => p.id))
      return delay(seed.batches.filter((b) => b.farmId === id && pens.has(b.penId)).map((b) => stripMoney(ctx, b)))
    },
    async get(ctx, batchId) {
      const id = requireFarm(ctx)
      const b = seed.batches.find((x) => x.id === batchId && x.farmId === id)
      const pens = new Set(scopePens(ctx, seed.pens).map((p) => p.id))
      if (!b || !pens.has(b.penId)) throw new ServiceError("not_found", "Lot introuvable.")
      return delay(stripMoney(ctx, b))
    },
  },

  journal: {
    async list(ctx, filter) {
      const id = requireFarm(ctx)
      const pens = new Set(scopePens(ctx, seed.pens).map((p) => p.id))
      return delay(
        seed.journalEntries.filter(
          (e) =>
            e.farmId === id &&
            pens.has(e.penId) &&
            (!filter?.batchId || e.batchId === filter.batchId) &&
            (!filter?.penId || e.penId === filter.penId),
        ),
      )
    },
  },

  alerts: {
    async list(ctx) {
      const id = requireFarm(ctx)
      const all = seed.alerts.filter((a) => a.farmId === id)
      if (ctx.role === "owner") return delay(all)
      const pens = new Set(ctx.penIds ?? [])
      const batchPen = new Map(seed.batches.map((b) => [b.id, b.penId]))
      return delay(
        all.filter((a) =>
          a.target.kind === "pen" ? pens.has(a.target.id) : a.target.kind === "batch" ? pens.has(batchPen.get(a.target.id) ?? "") : false,
        ),
      )
    },
  },

  platform: {
    async farms(ctx) {
      requireRole(ctx, "superadmin")
      return delay(seed.farms)
    },
  },

  team: {
    async members(ctx) {
      requireRole(ctx, "owner")
      const id = requireFarm(ctx)
      return delay(
        seed.memberships
          .filter((m) => m.farmId === id)
          .map((m) => ({ ...m, user: seed.users.find((u) => u.id === m.userId)! })),
      )
    },
  },
}
