/**
 * Modèle métier FarMan (phase 1, données simulées).
 *
 * Ces types sont le contrat entre l'interface et la future API (CdC §5.1).
 * Tout identifiant est un UUID ; toute donnée métier porte son farmId (R1).
 */

export type UUID = string
/** Date métier au format ISO `YYYY-MM-DD`. */
export type ISODate = string
/** Horodatage ISO 8601 complet. */
export type ISODateTime = string

/* ------------------------------------------------------------------ */
/* Identité, fermes, rôles                                             */
/* ------------------------------------------------------------------ */

export type Role = "superadmin" | "owner" | "supervisor"

export type FarmStatus = "active" | "suspended" | "pending_owner"

export type Locale = "fr" | "en"

export interface Farm {
  id: UUID
  /** Code lisible généré à la création (SA-02). */
  code: string
  name: string
  organization: string
  country: string
  /** Une seule devise par ferme, sans conversion (FM-156). */
  currency: string
  locale: Locale
  status: FarmStatus
  createdAt: ISODateTime
  ownerName?: string
  ownerContact?: string
  suspensionReason?: string
}

export interface User {
  id: UUID
  firstName: string
  lastName: string
  email?: string
  phone?: string
}

/** Appartenance d'un utilisateur à une ferme, avec son rôle. */
export interface Membership {
  id: UUID
  userId: UUID
  farmId: UUID
  role: Exclude<Role, "superadmin">
  active: boolean
  deactivationReason?: string
}

/** Affectation d'un superviseur à des enclos ou à une ligne entière (PR-02). */
export interface Assignment {
  id: UUID
  farmId: UUID
  userId: UUID
  scope: { kind: "pen"; penId: UUID } | { kind: "line"; lineId: UUID }
  validFrom: ISODate
  validTo?: ISODate
}

/* ------------------------------------------------------------------ */
/* Organisation de la ferme                                            */
/* ------------------------------------------------------------------ */

export type Vocation = "broiler" | "layer" | "layer_chicks" | "broiler_chicks"

export interface ProductionLine {
  id: UUID
  farmId: UUID
  name: string
  vocation: Vocation
  archived: boolean
}

export type PenType = "closed_building" | "open_pen" | "brooder" | "incubator"
export type PenStatus = "active" | "sanitary_break" | "out_of_service"
export type CapacityUnit = "subjects" | "eggs"

export interface Pen {
  id: UUID
  farmId: UUID
  lineId: UUID
  name: string
  type: PenType
  capacity: number
  capacityUnit: CapacityUnit
  equipment: string[]
  status: PenStatus
  /** Date de début du vide sanitaire en cours, le cas échéant. */
  sanitaryBreakSince?: ISODate
}

/* ------------------------------------------------------------------ */
/* Lots                                                                */
/* ------------------------------------------------------------------ */

export type BatchStatus = "planned" | "installed" | "producing" | "exiting" | "closed"

export type BatchCategory =
  | "chick"
  | "pullet"
  | "layer"
  | "broiler"
  | "breeder"
  | "spent_hen"

export type BatchOrigin =
  | { kind: "purchase"; supplierId: UUID; receptionId?: UUID; unitCost?: number }
  | { kind: "reinjection"; sourceBatchId: UUID }
  | { kind: "opening" }

export interface Batch {
  id: UUID
  farmId: UUID
  /** Code immuable vocation-année-séquence, ex. PON-2026-014 (FM-046). */
  code: string
  name?: string
  vocation: Vocation
  breed: string
  /** J0 : date d'éclosion. */
  hatchDate: ISODate
  hatchDateEstimated: boolean
  origin: BatchOrigin
  initialCount: number
  /** Effectif courant : dérivé, jamais saisi directement. */
  currentCount: number
  category: BatchCategory
  status: BatchStatus
  penId: UUID
  parentBatchId?: UUID
  installedAt?: ISODate
  plannedArrival?: ISODate
  closedAt?: ISODate
  /** Coût cumulé (propriétaire uniquement, R4). Absent = « à renseigner ». */
  cumulativeCost?: number
  /** Recettes cumulées (propriétaire uniquement, R4). */
  cumulativeRevenue?: number
}

/* ------------------------------------------------------------------ */
/* Journal de saisie                                                   */
/* ------------------------------------------------------------------ */

export type SyncStatus = "pending" | "synced" | "conflict" | "rejected"

export interface JournalEntry {
  id: UUID
  /** Identifiant d'opération créé sur l'appareil (R2). */
  operationId: UUID
  farmId: UUID
  batchId: UUID
  penId: UUID
  /** Date d'activité (distincte de la date d'enregistrement). */
  activityDate: ISODate
  recordedAt: ISODateTime
  authorId: UUID
  feedKg?: number
  feedItemId?: UUID
  /** null = eau « indisponible » (jamais un 0 fictif). */
  waterLiters?: number | null
  eggsCollected?: number
  eggsBroken?: number
  eggsDowngraded?: number
  mortality?: number
  mortalityCause?: string
  weighingSampleSize?: number
  weighingTotalKg?: number
  observation?: string
  syncStatus: SyncStatus
}

/* ------------------------------------------------------------------ */
/* Alertes                                                             */
/* ------------------------------------------------------------------ */

export type AlertSeverity = "critical" | "warning" | "info"
export type AlertStatus = "active" | "acknowledged" | "justified" | "resolved"
export type AlertRule =
  | "vaccination_missed"
  | "vet_stock_missing"
  | "journal_late"
  | "mortality_threshold"
  | "laying_drop"
  | "pen_overload"
  | "input_low_stock"

export interface Alert {
  id: UUID
  farmId: UUID
  rule: AlertRule
  severity: AlertSeverity
  status: AlertStatus
  title: string
  /** Preuve : valeur observée, seuil, date (TR-06). */
  evidence: string
  target: { kind: "batch" | "pen" | "line" | "item"; id: UUID; label: string }
  raisedAt: ISODateTime
}
