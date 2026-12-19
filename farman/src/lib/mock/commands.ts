import type {
  ItemCategory,
  JournalType,
  Lang,
  LossType,
  OutputProduct,
  PenState,
  PenType,
  Role,
  BatchState,
  OrganizationSettings,
} from "@/lib/domain/types";
import type { HealthStep, ProfileMeasure, ProfileVocabulary, Text } from "@/lib/domain/profiles";

// Every command the simulated server accepts. Field facts can be queued offline.
export type Command =
  | { type: "journal.record"; payload: JournalPayload }
  | { type: "health.act"; payload: { batchId: string; dueId?: string; itemId: string; stockLotId?: string; dose: number; activityDate: string; note: string } }
  | { type: "loss.declare"; payload: { lossType: LossType; quantity: number; batchId?: string; itemId?: string; causeId: string; note: string; activityDate: string } }
  | {
      type: "batch.install";
      payload: {
        batchId: string;
        chickReceiptId?: string;
        /** Part d'un plan de répartition confirmée par le responsable (4b.2). */
        allocationId?: string;
        /** Profil d'élevage du lot (4a.5). */
        profileId: string;
        breedId: string;
        hatchDate: string;
        hatchEstimated: boolean;
        count: number;
        penId: string;
        name: string;
        waiverReason?: string;
      };
    }
  | { type: "batch.changeState"; payload: { batchId: string; to: BatchState; version: number } }
  | { type: "batch.reclassify"; payload: { batchId: string; categoryId: string } }
  | { type: "batch.completeCost"; payload: { batchId: string; cost: number } }
  // Parcours du lot (4b) : répartition, mouvements, naissances, animaux identifiés, sorties, clôture.
  | { type: "receipt.plan"; payload: { receiptId: string; parts: { agencyId: string; quantity: number }[] } }
  | { type: "batch.transfer"; payload: { batchId: string; version: number; penId: string; activityDate: string; waiverReason?: string } }
  | { type: "batch.split"; payload: { batchId: string; version: number; activityDate: string; parts: { penId: string; quantity: number; name?: string; waiverReason?: string }[] } }
  | { type: "batch.merge"; payload: { targetBatchId: string; version: number; sourceBatchIds: string[]; activityDate: string; waiverReason?: string } }
  | { type: "batch.exit"; payload: { batchId: string; kind: "slaughter" | "cull" | "death"; quantity: number; product?: OutputProduct; animalIds?: string[]; causeId?: string; activityDate: string; note?: string } }
  | { type: "batch.close"; payload: { batchId: string; version: number; activityDate: string; sanitaryBreak: boolean } }
  | { type: "animal.register"; payload: { batchId: string; tag: string; sex: "female" | "male"; birthDate?: string; note?: string } }
  | { type: "batch.farrow"; payload: { batchId: string; motherAnimalId: string; bornAlive: number; stillborn: number; activityDate: string; penId?: string; name?: string; waiverReason?: string } }
  | { type: "batch.wean"; payload: { batchIds: string[]; penId: string; activityDate: string; name?: string; waiverReason?: string } }
  // Espaces physiques (Kernel CreatePhysicalSpaceRequest) : un regroupement ou un enclos, dans l'arbre d'une agence.
  | { type: "space.save"; payload: SpacePayload }
  | { type: "category.save"; payload: { id?: string; name: string; profileId: string; minAgeDays: number; maxAgeDays: number; minWeightG?: number; maxWeightG?: number; archived?: boolean } }
  | { type: "breed.save"; payload: { id?: string; name: string; profileId: string; archived?: boolean } }
  | { type: "breedingProfile.save"; payload: ProfilePayload }
  | { type: "unit.save"; payload: { code: string; label: string; dimension: "mass" | "volume" | "count"; toBase: number } }
  | { type: "cause.save"; payload: { id?: string; label: string; appliesTo: LossType[]; archived?: boolean } }
  | { type: "organization.settings"; payload: { name: string; language: Lang; settings: OrganizationSettings } }
  | { type: "member.invite"; payload: { contact: string; role: Role; agencyIds: string[]; validFrom: string } }
  // Responsable principal d'une agence (Kernel AssignOperationalResponsibilityRequest) ; userId null : poste vacant.
  | { type: "responsibility.set"; payload: { agencyId: string; userId: string | null; validFrom: string } }
  // Agences (Kernel CreateAgencyRequest / UpdateAgencyRequest, puis suspend, activate, close).
  | { type: "agency.save"; payload: AgencyPayload }
  | { type: "agency.suspend"; payload: { agencyId: string; reason: string } }
  | { type: "agency.activate"; payload: { agencyId: string; reason: string } }
  | { type: "agency.close"; payload: { agencyId: string; reason: string } }
  // Personnel sans compte (D5) et demandes de personnel (3.5, 3.6).
  | { type: "staff.save"; payload: { id?: string; name: string; jobTitle: string; monthlyCost: number; active?: boolean } }
  | { type: "staff.assign"; payload: { staffId: string; agencyId: string | null; startDate: string; endDate?: string } }
  | { type: "staffRequest.create"; payload: { agencyId: string; count: number; jobTitle: string; startDate: string; endDate?: string; reason: string } }
  | { type: "staffRequest.accept"; payload: { requestId: string; staffIds: string[] } }
  | { type: "staffRequest.reject"; payload: { requestId: string; reason: string } }
  | { type: "member.deactivate"; payload: { membershipId: string; reason: string } }
  | { type: "item.save"; payload: { id?: string; name: string; category: ItemCategory; unit: string; alertThreshold: number; archived?: boolean } }
  | { type: "supplier.save"; payload: { id?: string; name: string; contact: string; city: string; archived?: boolean } }
  | {
      type: "receipt.create";
      payload: {
        itemId: string;
        quantity: number;
        unitCost: number | null;
        supplierId: string;
        donation: boolean;
        donationReason?: string;
        manufacturerLot?: string;
        expiry?: string;
        activityDate: string;
      };
    }
  | { type: "chickReceipt.create"; payload: { supplierId: string; profileId: string; breedId: string; quantity: number; unitCost: number; activityDate: string } }
  | { type: "customer.save"; payload: { id?: string; name: string; contact: string; city: string } }
  | {
      type: "sale.create";
      payload: { customerId: string; source: "output_stock" | "batch"; product: OutputProduct; batchId?: string; quantity: number; unitPrice: number; activityDate: string };
    }
  | { type: "notification.read"; payload: { ids: string[] } }
  | { type: "alert.acknowledge"; payload: { alertId: string } }
  | { type: "profile.update"; payload: { name: string; email: string; phone: string; language: Lang } }
  // Nouvelle soumission par le business owner après un refus (rejected → pending).
  | { type: "organization.resubmit"; payload: OrganizationRequest & { note: string } }
  // platform
  // Décisions de la plateforme : corps GovernanceActionRequest du Kernel. Motif obligatoire sauf pour approve.
  | { type: "organization.approve"; payload: OrganizationDecisionPayload }
  | { type: "organization.reject"; payload: OrganizationDecisionPayload }
  | { type: "organization.suspend"; payload: OrganizationDecisionPayload }
  | { type: "organization.reopen"; payload: OrganizationDecisionPayload }
  | { type: "organization.close"; payload: OrganizationDecisionPayload }
  // public
  | {
      type: "auth.register";
      payload: { requestId: string; name: string; email: string; phone: string; password: string; language: Lang } & OrganizationRequest;
    }
  | { type: "invitation.accept"; payload: { token: string; name: string; password: string } }
  | { type: "invitation.decline"; payload: { token: string } }
  | { type: "contact.submit"; payload: { kind: "contact" | "demo"; name: string; contact: string; organization: string; subject: string; message: string } };

export type CommandType = Command["type"];

export interface SpacePayload {
  id?: string;
  /** Agence d'une racine ; un enfant prend l'agence de son parent. */
  agencyId?: string;
  parentSpaceId?: string;
  spaceType: "building" | "line" | "pen";
  name: string;
  description: string;
  /** Profil d'élevage porté par une ligne ou un enclos, hérité par les espaces contenus. */
  profileId?: string;
  active?: boolean;
  /** Enclos seulement. */
  pen?: { type: PenType; capacity: number; unit: "birds" | "eggs"; equipment: string[]; state: PenState; version?: number; reason?: string };
}

export interface AgencyPayload {
  id?: string;
  code: string;
  name: string;
  cityId: string;
  latitude?: number;
  longitude?: number;
  phone: string;
  whatsapp: string;
  agencyType: "site" | "depot";
  isPublic: boolean;
}

export interface OrganizationDecisionPayload {
  organizationId: string;
  reason: string;
}

/** Ce que le business owner décrit dans sa demande (CreateOrganizationRequest, sans les champs techniques). */
export interface OrganizationRequest {
  organizationName: string;
  /** Raison sociale ; reprend le nom si elle est vide. */
  longName: string;
  activityTypeCode: string;
  /** Ville du référentiel des localités. */
  cityId: string;
}

export interface JournalPayload {
  batchId: string;
  penId: string;
  type: JournalType;
  activityDate: string;
  feedItemId?: string;
  feedKg?: number;
  waterL?: number | "unavailable";
  eggsTotal?: number;
  eggsStandard?: number;
  eggsBroken?: number;
  eggsDowngraded?: number;
  mortality?: number;
  mortalityCauseId?: string;
  sampleSize?: number;
  sampleWeightKg?: number;
  method?: string;
  note?: string;
  /** Mesure libre du profil (type `measure`). */
  measureCode?: string;
  value?: number;
}

/** Ce que le business owner change dans un profil d'élevage ; chaque enregistrement crée une version. */
export interface ProfilePayload {
  profileId: string;
  /** Version lue avant modification (verrou optimiste). */
  version: number;
  enabled?: boolean;
  name?: Text;
  measures?: ProfileMeasure[];
  vocabulary?: ProfileVocabulary;
  healthPlan?: HealthStep[];
  /** Résumé lisible de la modification, gardé dans l'historique. */
  summary: string;
}

/** D-168 offline matrix. */
export const OFFLINE_FACTS: CommandType[] = ["journal.record", "health.act", "loss.declare"];
export const OFFLINE_PROVISIONAL: CommandType[] = ["batch.install"];
export const isOfflineCapable = (t: CommandType) => OFFLINE_FACTS.includes(t) || OFFLINE_PROVISIONAL.includes(t);

export const AGENCY_MANAGER_COMMANDS: CommandType[] = [
  "space.save",
  "staffRequest.create",
  "journal.record",
  "health.act",
  "loss.declare",
  "batch.install",
  "batch.changeState",
  "batch.reclassify",
  "batch.transfer",
  "batch.split",
  "batch.merge",
  "batch.exit",
  "batch.close",
  "animal.register",
  "batch.farrow",
  "batch.wean",
  "notification.read",
  "alert.acknowledge",
  "profile.update",
];
export const PLATFORM_COMMANDS: CommandType[] = ["organization.approve", "organization.reject", "organization.suspend", "organization.reopen", "organization.close"];
export const PUBLIC_COMMANDS: CommandType[] = ["auth.register", "invitation.accept", "invitation.decline", "contact.submit"];
export const USER_COMMANDS: CommandType[] = ["notification.read", "profile.update"];
