// Socle du serveur simulé : contexte d'appel, refus, périmètre, mouvements de stock et aides communes aux services.
import type { Agency, Batch, CommitResult, DB, Membership, Organization, Role, StockMovement } from "@/lib/domain/types";
import { nextCmp } from "@/lib/domain/rules";
import { addDays, todayISO } from "@/lib/format";
import { CITIES } from "@/lib/geo/localities";
import type { Command } from "./commands";
import { ownersOf, pushNotification } from "./alerts";
import { uid } from "./util";

/**
 * Contexte d'un appel, l'équivalent des en-têtes Kernel :
 * jeton de l'utilisateur, X-Organization-Id et X-Agency-Id.
 */
export interface Ctx {
  userId: string | null;
  organizationId: string | null;
  /** Agence courante. Absente, le serveur prend le siège de l'organisation. */
  agencyId?: string | null;
}

export interface Envelope {
  /** Clé d'idempotence (en-tête Kernel Idempotency-Key, règle R2). */
  operationId: string;
  command: Command;
}

export class Refusal extends Error {
  constructor(
    public code: string,
    public status: "rejected" | "conflict" = "rejected",
    public serverVersion?: number,
  ) {
    super(code);
  }
}

export const refuse = (code: string): never => {
  throw new Refusal(code);
};

export function membershipOf(db: DB, userId: string, organizationId: string): Membership | undefined {
  return db.memberships.find((m) => m.userId === userId && m.organizationId === organizationId && m.active);
}

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

/** Crée le siège d'une organisation : toute organisation a au moins une agence. */
export function createHeadquarters(db: DB, organization: Organization, createdAt = new Date().toISOString()): Agency {
  const place = (organization.cityId && CITIES.find((c) => c.id === organization.cityId)) || CITIES.find((c) => normalize(c.name) === normalize(organization.city));
  const agency: Agency = {
    id: uid("agc"),
    organizationId: organization.id,
    code: `${organization.code}-SIEGE`,
    name: "Siège",
    country: organization.country,
    city: organization.city,
    latitude: place?.lat,
    longitude: place?.lng,
    isHeadquarter: true,
    isPublic: false,
    agencyType: "site",
    active: true,
    createdAt,
  };
  db.agencies.push(agency);
  return agency;
}

export function headquartersOf(db: DB, organizationId: string): Agency | undefined {
  return db.agencies.find((a) => a.organizationId === organizationId && a.isHeadquarter);
}

/** X-Agency-Id : l'agence doit appartenir à l'organisation et être active. Sans agence demandée, le siège. */
export function resolveAgency(db: DB, ctx: Ctx): string | null {
  if (!ctx.organizationId) return null;
  const agencies = db.agencies.filter((a) => a.organizationId === ctx.organizationId && a.active);
  if (ctx.agencyId) {
    if (!agencies.some((a) => a.id === ctx.agencyId)) refuse("forbidden");
    return ctx.agencyId;
  }
  return (agencies.find((a) => a.isHeadquarter) ?? agencies[0])?.id ?? null;
}

/** Pen ids an agency manager may act on today (direct or via line, FM-018). */
export function scopePenIds(db: DB, userId: string, organizationId: string, date = todayISO()): string[] {
  const asg = db.assignments.filter(
    (a) => a.userId === userId && a.organizationId === organizationId && a.validFrom <= date && (!a.validTo || a.validTo >= date),
  );
  const penIds = new Set<string>();
  for (const a of asg) {
    if (a.penId) penIds.add(a.penId);
    if (a.lineId) db.pens.filter((p) => p.lineId === a.lineId).forEach((p) => penIds.add(p.id));
  }
  return [...penIds];
}

export function audit(db: DB, ctx: Ctx, action: string, target: string) {
  db.audit.push({ id: uid("aud"), organizationId: ctx.organizationId ?? undefined, actor: ctx.userId ?? "public", action, target, at: new Date().toISOString() });
}

export function anomaly(db: DB, organizationId: string, operationId: string, kind: "insufficient_stock" | "expired_product" | "conflict", message: string) {
  db.anomalies.push({ id: uid("ano"), organizationId, operationId, kind, message, at: new Date().toISOString(), status: "open" });
  for (const o of ownersOf(db, organizationId)) {
    pushNotification(db, {
      organizationId,
      userId: o,
      severity: "warning",
      title: "Anomalie de synchronisation à rapprocher",
      titleEn: "Sync anomaly to reconcile",
      body: message,
      href: "/proprietaire/tableau-de-bord",
      dedupeKey: `anomaly:${operationId}`,
    });
  }
}

/** Applies an input-stock movement, valuing outflows at the current CMP (D-13). */
export function applyMovement(
  db: DB,
  m: Omit<StockMovement, "id" | "cmpAfter" | "balanceAfter" | "unitCost"> & { unitCost?: number },
): StockMovement {
  let bal = db.balances.find((b) => b.itemId === m.itemId && b.organizationId === m.organizationId && b.agencyId === m.agencyId);
  if (!bal) {
    bal = { organizationId: m.organizationId, agencyId: m.agencyId, itemId: m.itemId, quantity: 0, cmp: 0 };
    db.balances.push(bal);
  }
  let unitCost = m.unitCost ?? bal.cmp;
  if (m.quantity > 0 && (m.type === "receipt" || m.type === "opening")) {
    bal.cmp = nextCmp(bal.quantity, bal.cmp, m.quantity, unitCost);
  } else {
    unitCost = bal.cmp;
  }
  bal.quantity = Math.round((bal.quantity + m.quantity) * 1000) / 1000;
  const mv: StockMovement = { ...m, id: uid("mv"), unitCost, cmpAfter: bal.cmp, balanceAfter: bal.quantity };
  db.movements.push(mv);
  return mv;
}

export function addOutput(db: DB, organizationId: string, agencyId: string, product: Parameters<typeof outputRow>[3], qty: number) {
  outputRow(db, organizationId, agencyId, product).available += qty;
}

export function outputRow(db: DB, organizationId: string, agencyId: string, product: DB["outputStock"][number]["product"]) {
  let row = db.outputStock.find((o) => o.organizationId === organizationId && o.agencyId === agencyId && o.product === product);
  if (!row) {
    row = { organizationId, agencyId, product, available: 0, blocked: 0 };
    db.outputStock.push(row);
  }
  return row;
}

export function batchEvent(db: DB, ctx: Ctx, batchId: string, type: DB["batchEvents"][number]["type"], detail: string) {
  db.batchEvents.push({ id: uid("bev"), organizationId: ctx.organizationId!, batchId, type, detail, at: new Date().toISOString(), by: ctx.userId! });
}

export function requireBatchInScope(db: DB, ctx: Ctx, role: Role, batchId: string): Batch {
  const b = db.batches.find((x) => x.id === batchId && x.organizationId === ctx.organizationId);
  if (!b) refuse("not_found");
  if (role === "agency_manager" && !scopePenIds(db, ctx.userId!, ctx.organizationId!).includes(b!.penId)) refuse("forbidden");
  return b!;
}

export function requirePenInScope(db: DB, ctx: Ctx, role: Role, penId: string) {
  const p = db.pens.find((x) => x.id === penId && x.organizationId === ctx.organizationId);
  if (!p) refuse("not_found");
  if (role === "agency_manager" && !scopePenIds(db, ctx.userId!, ctx.organizationId!).includes(penId)) refuse("forbidden");
  return p!;
}

export function withinWindow(db: DB, organizationId: string, date: string) {
  const organization = db.organizations.find((f) => f.id === organizationId)!;
  const today = todayISO();
  if (date > today) refuse("future_date");
  if (date < addDays(today, -organization.settings.retroWindowDays)) refuse("outside_window");
}

export function nextSeq(db: DB, key: string) {
  db.sequences[key] = (db.sequences[key] ?? 0) + 1;
  return db.sequences[key];
}

export function setAssignments(db: DB, ctx: Ctx, userId: string, penIds: string[], lineIds: string[], validFrom: string) {
  // Reassignment closes previous open assignments (PR-02 step 4).
  db.assignments
    .filter((a) => a.userId === userId && a.organizationId === ctx.organizationId && !a.validTo)
    .forEach((a) => (a.validTo = addDays(validFrom, -1) < a.validFrom ? a.validFrom : addDays(validFrom, -1)));
  db.assignments.push(
    ...penIds.map((penId) => ({ id: uid("asg"), organizationId: ctx.organizationId!, userId, penId, validFrom })),
    ...lineIds.map((lineId) => ({ id: uid("asg"), organizationId: ctx.organizationId!, userId, lineId, validFrom })),
  );
}

export function defaultSettings() {
  return { lossThresholdPct: 2, lateEntryDays: 1, retroWindowDays: 7, downgradedEggsPolicy: "output_class" as const, mortalityAlertPct: 0.5 };
}

export function defaultUnits(organizationId: string) {
  return [
    { id: uid("unt"), organizationId, code: "kg", label: "Kilogramme", dimension: "mass" as const, toBase: 1 },
    { id: uid("unt"), organizationId, code: "sac50", label: "Sac de 50 kg", dimension: "mass" as const, toBase: 50 },
    { id: uid("unt"), organizationId, code: "L", label: "Litre", dimension: "volume" as const, toBase: 1 },
    { id: uid("unt"), organizationId, code: "u", label: "Unité", dimension: "count" as const, toBase: 1 },
    { id: uid("unt"), organizationId, code: "plateau", label: "Plateau de 30", dimension: "count" as const, toBase: 30 },
    { id: uid("unt"), organizationId, code: "dose", label: "Dose", dimension: "count" as const, toBase: 1 },
  ];
}


/** Un traitement par commande, typé par sa charge utile. */
export type Handlers = {
  [K in Command["type"]]: (db: DB, ctx: Ctx, role: Role | null, operationId: string, p: Extract<Command, { type: K }>["payload"]) => CommitResult;
};

/** Déclare les traitements d'un service ; server.ts vérifie que toutes les commandes sont couvertes. */
export const defineHandlers = <K extends Command["type"]>(handlers: Pick<Handlers, K>) => handlers;
