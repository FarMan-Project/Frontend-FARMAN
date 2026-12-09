import type {
  Alert,
  Batch,
  Farm,
  JournalEntry,
  Membership,
  Pen,
  ProductionLine,
  Role,
  User,
  UUID,
} from "@/lib/domain/types"
import type { TokenClaims } from "@/lib/auth/token"

/**
 * Interfaces de service typées (CdC §5.1). Les écrans ne dépendent que de
 * ces interfaces ; l'implémentation simulée (`./mock`) sera remplacée par
 * des appels HTTP en phase 2 sans réécrire l'interface.
 *
 * Contexte : chaque appel reçoit les claims du jeton, comme le serveur les
 * déduira du JWT. La ferme n'est jamais passée en paramètre libre (R1).
 */

export type Ctx = TokenClaims

export class ServiceError extends Error {
  constructor(
    public readonly code: "unauthorized" | "forbidden" | "not_found" | "suspended" | "conflict" | "invalid",
    message: string,
  ) {
    super(message)
  }
}

export interface FarmChoice {
  farm: Farm
  role: Exclude<Role, "superadmin">
}

export interface LoginResult {
  user: User
  /** Super-administrateur : aucun choix de ferme. */
  isSuperadmin: boolean
  farms: FarmChoice[]
}

export interface AuthService {
  login(identifier: string, password: string): Promise<LoginResult>
  /** Émet un jeton pour la ferme choisie (TR-01 étape 3). */
  selectFarm(userId: UUID, farmId: UUID): Promise<string>
  superadminToken(userId: UUID): Promise<string>
  me(ctx: Ctx): Promise<User>
}

/** Vue d'un lot côté superviseur : aucun montant (R4). */
export type BatchView = Omit<Batch, "cumulativeCost" | "cumulativeRevenue"> &
  Partial<Pick<Batch, "cumulativeCost" | "cumulativeRevenue">>

export interface FarmService {
  current(ctx: Ctx): Promise<Farm>
  lines(ctx: Ctx): Promise<ProductionLine[]>
  /** Superviseur : uniquement ses enclos. */
  pens(ctx: Ctx): Promise<Pen[]>
}

export interface BatchService {
  list(ctx: Ctx): Promise<BatchView[]>
  get(ctx: Ctx, id: UUID): Promise<BatchView>
}

export interface JournalService {
  list(ctx: Ctx, filter?: { batchId?: UUID; penId?: UUID }): Promise<JournalEntry[]>
}

export interface AlertService {
  list(ctx: Ctx): Promise<Alert[]>
}

export interface PlatformService {
  /** Métadonnées seules, aucune donnée d'élevage (SA-01). */
  farms(ctx: Ctx): Promise<Farm[]>
}

export interface TeamService {
  members(ctx: Ctx): Promise<(Membership & { user: User })[]>
}

export interface Services {
  auth: AuthService
  farm: FarmService
  batches: BatchService
  journal: JournalService
  alerts: AlertService
  platform: PlatformService
  team: TeamService
}
