import type {
  ItemCategory,
  JournalType,
  Lang,
  LossType,
  OutputProduct,
  PenState,
  PenType,
  Role,
  Vocation,
  BatchState,
  OrganizationSettings,
} from "@/lib/domain/types";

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
        vocation: Vocation;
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
  | { type: "line.save"; payload: { id?: string; name: string; vocation: Vocation; description: string; archived?: boolean } }
  | {
      type: "pen.save";
      payload: { id?: string; lineId: string; name: string; type: PenType; capacity: number; unit: "birds" | "eggs"; equipment: string[]; state: PenState; version?: number; reason?: string };
    }
  | { type: "category.save"; payload: { id?: string; name: string; vocation: Vocation; minAgeDays: number; maxAgeDays: number; minWeightG?: number; maxWeightG?: number; archived?: boolean } }
  | { type: "breed.save"; payload: { id?: string; name: string; vocation: Vocation; archived?: boolean } }
  | { type: "unit.save"; payload: { code: string; label: string; dimension: "mass" | "volume" | "count"; toBase: number } }
  | { type: "cause.save"; payload: { id?: string; label: string; appliesTo: LossType[]; archived?: boolean } }
  | { type: "organization.settings"; payload: { name: string; language: Lang; settings: OrganizationSettings } }
  | { type: "member.invite"; payload: { contact: string; role: Role; penIds: string[]; lineIds: string[]; validFrom: string } }
  | { type: "assignment.set"; payload: { userId: string; penIds: string[]; lineIds: string[]; validFrom: string } }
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
  | { type: "chickReceipt.create"; payload: { supplierId: string; vocation: Vocation; breedId: string; quantity: number; unitCost: number; activityDate: string } }
  | { type: "customer.save"; payload: { id?: string; name: string; contact: string; city: string } }
  | {
      type: "sale.create";
      payload: { customerId: string; source: "output_stock" | "batch"; product: OutputProduct; batchId?: string; quantity: number; unitPrice: number; activityDate: string };
    }
  | { type: "notification.read"; payload: { ids: string[] } }
  | { type: "alert.acknowledge"; payload: { alertId: string } }
  | { type: "profile.update"; payload: { name: string; email: string; phone: string; language: Lang } }
  // platform
  | {
      type: "organization.provision";
      payload: { requestId: string; name: string; organisation: string; country: string; city: string; language: Lang; ownerContact: string; simulateInviteFailure?: boolean };
    }
  | { type: "organization.setStatus"; payload: { organizationId: string; to: "active" | "suspended"; reason: string } }
  // public
  | {
      type: "auth.register";
      payload: { requestId: string; name: string; email: string; phone: string; password: string; organizationName: string; country: string; city: string; language: Lang };
    }
  | { type: "invitation.accept"; payload: { token: string; name: string; password: string } }
  | { type: "invitation.decline"; payload: { token: string } }
  | { type: "contact.submit"; payload: { kind: "contact" | "demo"; name: string; contact: string; organization: string; subject: string; message: string } };

export type CommandType = Command["type"];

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
}

/** D-168 offline matrix. */
export const OFFLINE_FACTS: CommandType[] = ["journal.record", "health.act", "loss.declare"];
export const OFFLINE_PROVISIONAL: CommandType[] = ["batch.install"];
export const isOfflineCapable = (t: CommandType) => OFFLINE_FACTS.includes(t) || OFFLINE_PROVISIONAL.includes(t);

export const AGENCY_MANAGER_COMMANDS: CommandType[] = [
  "journal.record",
  "health.act",
  "loss.declare",
  "batch.install",
  "batch.changeState",
  "batch.reclassify",
  "notification.read",
  "alert.acknowledge",
  "profile.update",
];
export const PLATFORM_COMMANDS: CommandType[] = ["organization.provision", "organization.setStatus"];
export const PUBLIC_COMMANDS: CommandType[] = ["auth.register", "invitation.accept", "invitation.decline", "contact.submit"];
export const USER_COMMANDS: CommandType[] = ["notification.read", "profile.update"];
