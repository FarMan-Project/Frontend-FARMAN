// FarMan domain model. Every organization-scoped entity carries organizationId (R1).
// Organization > Agency (operating site) > spaces (lines, pens) > batches.

import type { OrganizationAction } from "./organizationLifecycle";

export type ID = string;
export type ISODate = string; // YYYY-MM-DD
export type ISODateTime = string;

export type Role = "business_owner" | "agency_manager";
export type PlatformRole = "superadmin" | "user";
/** governanceStatus du Kernel, en minuscules. Transitions : src/lib/domain/organizationLifecycle.ts. */
export type OrganizationStatus = "pending" | "active" | "rejected" | "suspended" | "closed";
export type Lang = "fr" | "en";

/**
 * Organisation cliente. Champs repris de CreateOrganizationRequest (Kernel) :
 * `name` tient lieu de `shortName`, `longName` est la raison sociale, `service` vaut toujours "FARMAN".
 */
export interface Organization {
  id: ID;
  code: string;
  name: string;
  longName: string;
  service: "FARMAN";
  /** Acteur métier propriétaire. Dans le serveur simulé : le compte du business owner. */
  businessActorId: ID;
  /** Type d'activité (DEFAULT_ACTIVITY_TYPES, décision D14). */
  activityTypeCode: string;
  country: string;
  city: string;
  /** Ville du référentiel des localités (src/lib/geo/localities.ts), quand elle y figure. */
  cityId?: string;
  currency: "XAF";
  language: Lang;
  status: OrganizationStatus;
  ownerContact: string;
  createdAt: ISODateTime;
  settings: OrganizationSettings;
  requestId?: string;
}

export interface OrganizationSettings {
  lossThresholdPct: number;
  lateEntryDays: number;
  retroWindowDays: number;
  downgradedEggsPolicy: "output_class" | "internal_use";
  mortalityAlertPct: number;
}

/** Historique du cycle de vie : soumission, nouvelles soumissions et décisions de la plateforme. */
export interface OrganizationStatusChange {
  id: ID;
  organizationId: ID;
  action: OrganizationAction;
  /** null pour la première soumission. */
  from: OrganizationStatus | null;
  to: OrganizationStatus;
  reason: string;
  at: ISODateTime;
  by: ID;
}

/**
 * Site d'exploitation d'une organisation, avec son responsable, ses espaces, ses lots et son stock.
 * Forme reprise du Kernel (AgencyResponse), réduite aux champs utilisés par FarMan.
 * Chaque organisation a au moins une agence, son siège (isHeadquarter).
 */
export interface Agency {
  id: ID;
  organizationId: ID;
  code: string;
  name: string;
  country: string;
  city: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  whatsapp?: string;
  isHeadquarter: boolean;
  /** Visible sur la marketplace publique (phase 7). */
  isPublic: boolean;
  /** `depot` : agence sans élevage, qui stocke et transfère (décision D10). */
  agencyType: "site" | "depot";
  active: boolean;
  createdAt: ISODateTime;
}

export interface User {
  id: ID;
  name: string;
  email: string;
  phone: string;
  password: string; // simulated only
  platformRole: PlatformRole;
  language: Lang;
  createdAt: ISODateTime;
}

export interface Membership {
  id: ID;
  userId: ID;
  organizationId: ID;
  role: Role;
  active: boolean;
  since: ISODate;
  deactivatedReason?: string;
}

export interface Invitation {
  token: string;
  organizationId: ID;
  role: Role;
  contact: string;
  state: "pending" | "used" | "expired";
  createdAt: ISODateTime;
  invitedBy: ID;
}

export type Vocation = "broiler" | "layer_eggs" | "layer_chicks" | "broiler_chicks";
export const VOCATIONS: Vocation[] = ["layer_eggs", "broiler", "layer_chicks", "broiler_chicks"];

export interface Line {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  name: string;
  vocation: Vocation;
  description: string;
  archived: boolean;
}

export type PenType = "closed" | "open" | "brooder" | "incubator";
export type PenState = "active" | "sanitary_break" | "out_of_service";

export interface Pen {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  lineId: ID;
  name: string;
  type: PenType;
  capacity: number;
  unit: "birds" | "eggs";
  equipment: string[];
  state: PenState;
  version: number;
}

export interface Assignment {
  id: ID;
  organizationId: ID;
  userId: ID;
  penId?: ID;
  lineId?: ID;
  validFrom: ISODate;
  validTo?: ISODate;
}

export interface Category {
  id: ID;
  organizationId: ID;
  name: string;
  vocation: Vocation;
  minAgeDays: number;
  maxAgeDays: number;
  minWeightG?: number;
  maxWeightG?: number;
  version: number;
  archived: boolean;
}

export interface Breed {
  id: ID;
  organizationId: ID;
  name: string;
  vocation: Vocation;
  archived: boolean;
}

export type Dimension = "mass" | "volume" | "count";
export interface Unit {
  id: ID;
  organizationId: ID;
  code: string;
  label: string;
  dimension: Dimension;
  toBase: number; // factor to the dimension's base unit (kg, L, unit)
}

export interface LossCause {
  id: ID;
  organizationId: ID;
  label: string;
  appliesTo: LossType[];
  archived: boolean;
}

export type ItemCategory = "feed" | "veterinary" | "litter" | "chicks" | "other";
export interface Item {
  id: ID;
  organizationId: ID;
  name: string;
  category: ItemCategory;
  unit: string; // unit code
  alertThreshold: number;
  archived: boolean;
}

export interface Supplier {
  id: ID;
  organizationId: ID;
  name: string;
  contact: string;
  city: string;
  archived: boolean;
}

export interface ItemBalance {
  organizationId: ID;
  agencyId: ID;
  itemId: ID;
  quantity: number;
  cmp: number;
}

export interface StockLot {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  itemId: ID;
  receiptId: ID;
  manufacturerLot: string;
  expiry: ISODate;
  remaining: number;
}

export type MovementType = "receipt" | "consumption" | "adjustment" | "opening" | "return";
export interface StockMovement {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  itemId: ID;
  type: MovementType;
  quantity: number; // signed
  unitCost: number;
  cmpAfter: number;
  balanceAfter: number;
  batchId?: ID;
  penId?: ID;
  sourceId: ID;
  activityDate: ISODate;
  createdAt: ISODateTime;
  createdBy: ID;
}

export interface Receipt {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  itemId: ID;
  quantity: number;
  unitCost: number;
  supplierId: ID;
  donation: boolean;
  donationReason?: string;
  manufacturerLot?: string;
  expiry?: ISODate;
  activityDate: ISODate;
  createdAt: ISODateTime;
  createdBy: ID;
}

export interface ChickReceipt {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  supplierId: ID;
  vocation: Vocation;
  breedId: ID;
  quantity: number;
  unitCost: number;
  activityDate: ISODate;
  installedBatchId?: ID;
  createdAt: ISODateTime;
}

export type BatchState = "planned" | "installed" | "in_production" | "exiting" | "closed";
export interface Batch {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  code: string;
  name: string;
  vocation: Vocation;
  breedId: ID;
  hatchDate: ISODate;
  hatchEstimated: boolean;
  origin: "purchase" | "reinjection" | "opening";
  chickReceiptId?: ID;
  initialCount: number;
  currentCount: number;
  categoryId: ID;
  penId: ID;
  state: BatchState;
  purchaseCost: number | null; // null = "à renseigner" (D-03)
  installedAt: ISODate;
  version: number;
  provisional?: boolean;
}

export type BatchEventType =
  | "installed"
  | "state_changed"
  | "reclassified"
  | "cost_completed"
  | "sale"
  | "mortality"
  | "loss"
  | "health_act";
export interface BatchEvent {
  id: ID;
  organizationId: ID;
  batchId: ID;
  type: BatchEventType;
  detail: string;
  at: ISODateTime;
  by: ID;
}

export type JournalType = "feed" | "water" | "eggs" | "mortality" | "weighing" | "observation";
export interface JournalEntry {
  id: ID;
  organizationId: ID;
  operationId: ID;
  batchId: ID;
  penId: ID;
  type: JournalType;
  activityDate: ISODate;
  recordedAt: ISODateTime;
  author: ID;
  // payloads
  feedItemId?: ID;
  feedKg?: number;
  waterL?: number | "unavailable";
  eggsTotal?: number;
  eggsStandard?: number;
  eggsBroken?: number;
  eggsDowngraded?: number;
  mortality?: number;
  mortalityCauseId?: ID;
  sampleSize?: number;
  sampleWeightKg?: number;
  method?: string;
  note?: string;
  valuedCost?: number; // owner only
}

export interface HealthDue {
  id: ID;
  organizationId: ID;
  batchId: ID;
  label: string;
  ageDay: number;
  dueDate: ISODate;
  productItemId: ID;
  status: "expected" | "done" | "postponed";
  actId?: ID;
}

export interface HealthAct {
  id: ID;
  organizationId: ID;
  operationId: ID;
  batchId: ID;
  dueId?: ID;
  itemId: ID;
  stockLotId?: ID;
  dose: number;
  activityDate: ISODate;
  note: string;
  author: ID;
  recordedAt: ISODateTime;
}

export type LossType = "birds" | "eggs_broken" | "spoiled_input" | "theft";
export interface Loss {
  id: ID;
  organizationId: ID;
  operationId: ID;
  type: LossType;
  quantity: number;
  batchId?: ID;
  itemId?: ID;
  causeId: ID;
  note: string;
  needsOwnerConfirmation: boolean;
  status: "recorded" | "awaiting_confirmation" | "confirmed" | "contested";
  valuedAmount: number; // owner only (R4)
  activityDate: ISODate;
  author: ID;
  recordedAt: ISODateTime;
}

export type OutputProduct = "eggs_standard" | "eggs_downgraded" | "chicks" | "broilers" | "culled_hens";
export interface OutputStock {
  organizationId: ID;
  agencyId: ID;
  product: OutputProduct;
  available: number;
  blocked: number;
}

export interface Customer {
  id: ID;
  organizationId: ID;
  name: string;
  contact: string;
  city: string;
}

export interface Sale {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  operationId: ID;
  customerId: ID;
  source: "output_stock" | "batch";
  product: OutputProduct;
  batchId?: ID;
  quantity: number;
  unitPrice: number;
  total: number;
  activityDate: ISODate;
  createdAt: ISODateTime;
  createdBy: ID;
}

export type AlertRule = "late_entry" | "low_stock" | "mortality" | "over_capacity" | "vaccine_due";
export type AlertSeverity = "critical" | "warning" | "info";
export interface Alert {
  id: ID;
  organizationId: ID;
  rule: AlertRule;
  severity: AlertSeverity;
  subjectType: "pen" | "batch" | "item";
  subjectId: ID;
  value: string;
  threshold: string;
  at: ISODateTime;
  status: "active" | "acknowledged" | "justified" | "resolved";
  occurrenceKey: string;
}

export interface Notification {
  id: ID;
  organizationId?: ID;
  userId: ID;
  severity: AlertSeverity;
  title: string;
  titleEn: string;
  body?: string;
  bodyEn?: string;
  href?: string;
  at: ISODateTime;
  read: boolean;
  dedupeKey: string;
  alertId?: ID;
}

export interface Anomaly {
  id: ID;
  organizationId: ID;
  operationId: ID;
  kind: "insufficient_stock" | "expired_product" | "conflict";
  message: string;
  at: ISODateTime;
  status: "open" | "resolved";
}

export interface AuditEntry {
  id: ID;
  organizationId?: ID;
  actor: ID;
  action: string;
  target: string;
  at: ISODateTime;
}

export interface ContactRequest {
  id: ID;
  kind: "contact" | "demo";
  name: string;
  contact: string;
  organization: string;
  subject: string;
  message: string;
  at: ISODateTime;
}

export interface ServerOpRecord {
  organizationId: ID;
  operationId: ID;
  hash: string;
  result: CommitResult;
  at?: ISODateTime;
}

export type CommitStatus = "confirmed" | "conflict" | "rejected";
export interface CommitResult {
  status: CommitStatus;
  message?: string;
  anomaly?: string;
  entityId?: ID;
  serverVersion?: number;
  /** Conflict on a reused operationId: when the server recorded its own version. */
  serverRecordedAt?: ISODateTime;
}

export interface DB {
  version: number;
  seededAt: ISODateTime;
  organizations: Organization[];
  agencies: Agency[];
  organizationStatusChanges: OrganizationStatusChange[];
  users: User[];
  memberships: Membership[];
  invitations: Invitation[];
  lines: Line[];
  pens: Pen[];
  assignments: Assignment[];
  categories: Category[];
  breeds: Breed[];
  units: Unit[];
  lossCauses: LossCause[];
  items: Item[];
  suppliers: Supplier[];
  balances: ItemBalance[];
  stockLots: StockLot[];
  movements: StockMovement[];
  receipts: Receipt[];
  chickReceipts: ChickReceipt[];
  batches: Batch[];
  batchEvents: BatchEvent[];
  journal: JournalEntry[];
  healthDues: HealthDue[];
  healthActs: HealthAct[];
  losses: Loss[];
  outputStock: OutputStock[];
  customers: Customer[];
  sales: Sale[];
  alerts: Alert[];
  notifications: Notification[];
  anomalies: Anomaly[];
  audit: AuditEntry[];
  contactRequests: ContactRequest[];
  serverOps: ServerOpRecord[];
  sequences: Record<string, number>;
}
