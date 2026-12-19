import type { BreedingProfile, ProfileVersion } from "./profiles";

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
  /** Ville du référentiel des localités, quand elle y figure. */
  cityId?: string;
  /** governanceStatus du Kernel ; seule une agence active reçoit des saisies. */
  status: AgencyStatus;
  createdAt: ISODateTime;
}

export type AgencyStatus = "active" | "suspended" | "closed";

/**
 * Responsabilité opérationnelle (Kernel OperationalResponsibilityResponse) : le responsable d'une agence (D11).
 * Un responsable principal par agence à une date donnée ; une même personne peut diriger plusieurs agences.
 * `userId` vaut `pending:<jeton>` tant que l'invitation n'est pas acceptée.
 */
export interface OperationalResponsibility {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  userId: ID;
  responsibilityType: "AGENCY_MANAGER";
  primaryResponsibility: true;
  validFrom: ISODate;
  validTo?: ISODate;
}

/** Personnel d'une organisation (D5) : une ressource sans compte, sur le modèle des employés de paie du Kernel. */
export interface StaffMember {
  id: ID;
  organizationId: ID;
  name: string;
  /** Fonction (Kernel `position`). */
  jobTitle: string;
  /** Coût mensuel (Kernel `baseSalary`), en XAF. Montant : jamais transmis au responsable (R4). */
  monthlyCost: number;
  /** Agence d'affectation ; absente tant que la personne n'est pas affectée. */
  agencyId?: ID;
  startDate?: ISODate;
  endDate?: ISODate;
  active: boolean;
}

/** Demande de personnel d'un responsable d'agence, puis décision du business owner (3.6). */
export interface StaffRequest {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  requestedBy: ID;
  count: number;
  jobTitle: string;
  startDate: ISODate;
  endDate?: ISODate;
  reason: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: ISODateTime;
  decidedBy?: ID;
  decidedAt?: ISODateTime;
  decisionReason?: string;
  staffIds: ID[];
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
  /** Agences que l'invité dirigera (responsable d'agence). */
  agencyIds: ID[];
  contact: string;
  state: "pending" | "used" | "expired";
  createdAt: ISODateTime;
  invitedBy: ID;
}


/**
 * Espace physique d'une agence (Kernel PhysicalSpaceResponse) : un arbre de regroupements (bâtiment, ligne)
 * dont les feuilles sont les enclos, qui hébergent les lots. Fonctions utiles : src/lib/domain/spaces.ts.
 */
interface SpaceBase {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  parentSpaceId?: ID;
  code: string;
  name: string;
  description: string;
  /** Profondeur dans l'arbre (0 pour une racine). */
  levelNumber: number;
  active: boolean;
}

/** Regroupement d'espaces. Une ligne porte le profil d'élevage de ses enclos. */
export interface SpaceGroup extends SpaceBase {
  spaceType: "building" | "line";
  /** Profil d'élevage (4a.5), hérité par les espaces contenus. */
  profileId?: ID;
  capacity: 0;
}

export type PenType = "closed" | "open" | "brooder" | "incubator";
export type PenState = "active" | "sanitary_break" | "out_of_service";

/** Enclos : l'espace qui héberge les lots. Son profil est le sien, ou celui de son plus proche ancêtre. */
export interface Pen extends SpaceBase {
  spaceType: "pen";
  profileId?: ID;
  type: PenType;
  capacity: number;
  unit: "birds" | "eggs";
  equipment: string[];
  state: PenState;
  version: number;
}

export type PhysicalSpace = SpaceGroup | Pen;

export interface Category {
  id: ID;
  organizationId: ID;
  name: string;
  /** Profil d'élevage : une catégorie est un stade de ce profil. */
  profileId: ID;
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
  profileId: ID;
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
  profileId: ID;
  breedId: ID;
  quantity: number;
  unitCost: number;
  activityDate: ISODate;
  installedBatchId?: ID;
  createdAt: ISODateTime;
  /** Numéro du lot reçu (4b.2), attribué quand le business owner prépare un plan de répartition. */
  code?: string;
}

/**
 * Part d'une réception destinée à une agence (D9, 4b.2). Le responsable de l'agence la confirme
 * en l'installant dans ses espaces ; elle devient alors un sous-lot lié à la réception.
 */
export interface ReceiptAllocation {
  id: ID;
  organizationId: ID;
  receiptId: ID;
  agencyId: ID;
  quantity: number;
  status: "planned" | "installed" | "cancelled";
  batchId?: ID;
  createdAt: ISODateTime;
  createdBy: ID;
}

export type BatchState = "planned" | "installed" | "in_production" | "exiting" | "closed";
export interface Batch {
  id: ID;
  organizationId: ID;
  agencyId: ID;
  code: string;
  name: string;
  profileId: ID;
  /** Version du profil à l'installation, gardée pour la traçabilité. */
  profileVersion: number;
  breedId: ID;
  hatchDate: ISODate;
  hatchEstimated: boolean;
  /** Entrée du lot (4b.1) : achat, naissance interne, ou part d'un autre lot (scission, sevrage). */
  origin: "purchase" | "reinjection" | "opening" | "birth" | "split" | "weaning";
  chickReceiptId?: ID;
  /** Part du plan de répartition d'où vient le lot. */
  allocationId?: ID;
  /** Mère d'une portée (4b.4). */
  motherAnimalId?: ID;
  initialCount: number;
  currentCount: number;
  categoryId: ID;
  penId: ID;
  state: BatchState;
  purchaseCost: number | null; // null = "à renseigner" (D-03)
  installedAt: ISODate;
  version: number;
  provisional?: boolean;
  closedAt?: ISODate;
  /** Bilan figé à la clôture (4b.7). */
  closing?: BatchClosing;
}

/** Bilan d'un lot clôturé : chaque terme de l'effectif, l'aliment consommé, les ventes. */
export interface BatchClosing {
  terms: Partial<Record<HeadcountKind, number>>;
  feedKg: number;
  salesTotal: number;
  sold: number;
  days: number;
  closedBy: ID;
}

/**
 * Mouvement de l'effectif d'un lot (4b.8). L'effectif est la somme de ces mouvements ;
 * `Batch.currentCount` n'en est qu'une projection, recalculée à chaque mouvement.
 */
export type HeadcountKind =
  | "entry"
  | "birth"
  | "split_in"
  | "merge_in"
  | "split_out"
  | "merge_out"
  | "death"
  | "loss"
  | "theft"
  | "sale"
  | "slaughter"
  | "cull"
  | "adjustment";
export const HEADCOUNT_IN: HeadcountKind[] = ["entry", "birth", "split_in", "merge_in"];

export interface HeadcountMovement {
  id: ID;
  organizationId: ID;
  batchId: ID;
  kind: HeadcountKind;
  /** Signé : positif pour une entrée, négatif pour une sortie. */
  quantity: number;
  activityDate: ISODate;
  /** Saisie, vente, perte ou lien de généalogie à l'origine du mouvement. */
  sourceId?: ID;
  /** Animaux identifiés concernés (suivi individuel). */
  animalIds?: ID[];
  note?: string;
  at: ISODateTime;
  by: ID;
}

/**
 * Lien de généalogie (4b.9), sur le modèle `genealogy` du Kernel : une quantité passe d'un lot
 * d'entrée (une réception ou un lot) à un lot de sortie.
 */
export interface LotLink {
  id: ID;
  organizationId: ID;
  inputType: "receipt" | "batch";
  inputId: ID;
  outputBatchId: ID;
  quantity: number;
  kind: "allocation" | "install" | "split" | "merge" | "birth" | "weaning";
  activityDate: ISODate;
  at: ISODateTime;
  by: ID;
}

/** Animal identifié (4b.5), pour les reproducteurs des profils en suivi individuel ou mixte. */
export interface Animal {
  id: ID;
  organizationId: ID;
  batchId: ID;
  /** Numéro de boucle, unique dans l'organisation. */
  tag: string;
  sex: "female" | "male";
  birthDate?: ISODate;
  status: "present" | "dead" | "sold" | "culled" | "slaughtered";
  enteredAt: ISODate;
  exitedAt?: ISODate;
  note?: string;
}

export type BatchEventType =
  | "installed"
  | "state_changed"
  | "reclassified"
  | "cost_completed"
  | "sale"
  | "mortality"
  | "loss"
  | "health_act"
  | "transferred"
  | "split"
  | "merged"
  | "exit"
  | "closed"
  | "birth"
  | "weaned"
  | "animal";
export interface BatchEvent {
  id: ID;
  organizationId: ID;
  batchId: ID;
  type: BatchEventType;
  detail: string;
  at: ISODateTime;
  by: ID;
}

/** Nature d'une saisie : les mesures intégrées, et `measure` pour une mesure libre d'un profil. */
export type JournalType = "feed" | "water" | "eggs" | "mortality" | "weighing" | "observation" | "measure";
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
  /** Mesure libre (type `measure`) : code de la mesure dans le profil, et valeur dans son unité. */
  measureCode?: string;
  value?: number;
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

export type OutputProduct = "eggs_standard" | "eggs_downgraded" | "chicks" | "broilers" | "culled_hens" | "fattening_pigs" | "piglets" | "culled_sows";
/** Tous les produits de sortie ; chaque agence a une ligne de stock de sortie par produit. */
export const OUTPUT_PRODUCTS: OutputProduct[] = ["eggs_standard", "eggs_downgraded", "chicks", "broilers", "culled_hens", "fattening_pigs", "piglets", "culled_sows"];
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
  spaces: PhysicalSpace[];
  responsibilities: OperationalResponsibility[];
  staff: StaffMember[];
  staffRequests: StaffRequest[];
  profiles: BreedingProfile[];
  profileHistory: ProfileVersion[];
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
  allocations: ReceiptAllocation[];
  batches: Batch[];
  headcount: HeadcountMovement[];
  lotLinks: LotLink[];
  animals: Animal[];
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
