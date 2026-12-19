// Socle du serveur simulé : contexte d'appel, refus, périmètre, mouvements de stock et aides communes aux services.
import type { Agency, Batch, CommitResult, DB, HeadcountKind, HeadcountMovement, Membership, Organization, Role, StockMovement } from "@/lib/domain/types";
import { headcountOf } from "@/lib/domain/lineage";
import { nextCmp } from "@/lib/domain/rules";
import { cloneDefinition, definitionOf, PROFILE_TEMPLATES, type BreedingProfile } from "@/lib/domain/profiles";
import { addDays, todayISO } from "@/lib/format";
import { CITIES } from "@/lib/geo/localities";
import { findPen, pensOf } from "@/lib/domain/spaces";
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
    cityId: place?.id,
    status: "active",
    createdAt,
  };
  db.agencies.push(agency);
  return agency;
}

/**
 * Copie les profils d'élevage livrés dans une organisation (4a.1). Un profil est activé quand le
 * type d'activité de l'organisation le prévoit ; le business owner active les autres au besoin.
 * La version 1 de chaque profil entre dans l'historique.
 */
export function createProfiles(db: DB, organization: Organization, at = new Date().toISOString()): BreedingProfile[] {
  const created = PROFILE_TEMPLATES.map((t): BreedingProfile => ({
    ...cloneDefinition(t),
    id: uid("prf"),
    organizationId: organization.id,
    version: 1,
    enabled: t.activityTypes.includes(organization.activityTypeCode),
    updatedAt: at,
    updatedBy: null,
  }));
  db.profiles.push(...created);
  for (const p of created)
    db.profileHistory.push({ id: uid("prv"), profileId: p.id, organizationId: organization.id, version: 1, snapshot: definitionOf(p), summary: "Profil livré par FarMan", at, by: null });
  return created;
}

export function headquartersOf(db: DB, organizationId: string): Agency | undefined {
  return db.agencies.find((a) => a.organizationId === organizationId && a.isHeadquarter);
}

/**
 * X-Agency-Id : l'agence doit appartenir à l'organisation, être active et, pour un responsable,
 * faire partie des agences qu'il dirige. Sans agence demandée : le siège (business owner)
 * ou la première agence dirigée (responsable).
 */
export function resolveAgency(db: DB, ctx: Ctx, role: Role | null): string | null {
  if (!ctx.organizationId) return null;
  const active = db.agencies.filter((a) => a.organizationId === ctx.organizationId && a.status === "active");
  const allowed = role === "agency_manager" && ctx.userId ? scopeAgencyIds(db, ctx.userId, ctx.organizationId) : active.map((a) => a.id);
  if (ctx.agencyId) {
    if (!allowed.includes(ctx.agencyId)) refuse("forbidden");
    return ctx.agencyId;
  }
  if (role === "agency_manager") return allowed[0] ?? null;
  return (active.find((a) => a.isHeadquarter) ?? active[0])?.id ?? null;
}

/** R1 (3.3) : agences actives qu'un responsable dirige à une date donnée. */
export function scopeAgencyIds(db: DB, userId: string, organizationId: string, date = todayISO()): string[] {
  const led = new Set(
    db.responsibilities
      .filter((r) => r.userId === userId && r.organizationId === organizationId && r.validFrom <= date && (!r.validTo || r.validTo >= date))
      .map((r) => r.agencyId),
  );
  return db.agencies.filter((a) => led.has(a.id) && a.status === "active").map((a) => a.id);
}

/** Enclos des agences dirigées (dérivé de scopeAgencyIds) : ce que voit un responsable. */
export function scopePenIds(db: DB, userId: string, organizationId: string, date = todayISO()): string[] {
  const agencies = scopeAgencyIds(db, userId, organizationId, date);
  return pensOf(db, organizationId)
    .filter((p) => agencies.includes(p.agencyId))
    .map((p) => p.id);
}

/** Responsables d'une agence à une date (pour les notifications). */
export function managersOfAgency(db: DB, agencyId: string, date = todayISO()): string[] {
  return db.responsibilities.filter((r) => r.agencyId === agencyId && r.validFrom <= date && (!r.validTo || r.validTo >= date) && !r.userId.startsWith("pending:")).map((r) => r.userId);
}

/** Refuse une saisie dans une agence suspendue ou fermée. */
export function requireActiveAgency(db: DB, agencyId: string) {
  const a = db.agencies.find((x) => x.id === agencyId);
  if (!a || a.status !== "active") refuse("agency_inactive");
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

/**
 * Seule écriture de l'effectif (4b.8) : ajoute un mouvement au registre, refuse un effectif négatif,
 * puis recalcule `currentCount` à partir du registre.
 */
export function moveHeadcount(
  db: DB,
  ctx: Ctx,
  batch: Batch,
  kind: HeadcountKind,
  quantity: number,
  extra: Pick<HeadcountMovement, "activityDate"> & Partial<Pick<HeadcountMovement, "sourceId" | "animalIds" | "note">>,
  bumpVersion = true,
): HeadcountMovement {
  if (!Number.isInteger(quantity) || quantity === 0) refuse("invalid_quantity");
  const current = headcountOf(db, batch.id);
  if (current + quantity < 0) refuse("exceeds_headcount");
  const m: HeadcountMovement = { id: uid("hcm"), organizationId: batch.organizationId, batchId: batch.id, kind, quantity, ...extra, at: new Date().toISOString(), by: ctx.userId! };
  db.headcount.push(m);
  batch.currentCount = current + quantity;
  if (bumpVersion) batch.version++;
  return m;
}

export function batchEvent(db: DB, ctx: Ctx, batchId: string, type: DB["batchEvents"][number]["type"], detail: string) {
  db.batchEvents.push({ id: uid("bev"), organizationId: ctx.organizationId!, batchId, type, detail, at: new Date().toISOString(), by: ctx.userId! });
}

export function requireBatchInScope(db: DB, ctx: Ctx, role: Role, batchId: string): Batch {
  const b = db.batches.find((x) => x.id === batchId && x.organizationId === ctx.organizationId);
  if (!b) refuse("not_found");
  if (role === "agency_manager" && !scopeAgencyIds(db, ctx.userId!, ctx.organizationId!).includes(b!.agencyId)) refuse("forbidden");
  requireActiveAgency(db, b!.agencyId);
  return b!;
}

export function requirePenInScope(db: DB, ctx: Ctx, role: Role, penId: string) {
  const p = findPen(db, penId);
  if (!p || p.organizationId !== ctx.organizationId) return refuse("not_found");
  if (role === "agency_manager" && !scopeAgencyIds(db, ctx.userId!, ctx.organizationId!).includes(p.agencyId)) refuse("forbidden");
  requireActiveAgency(db, p.agencyId);
  return p;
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

/**
 * Nomme le responsable principal d'une agence (D11) : la responsabilité en cours est close la veille,
 * puis la nouvelle commence. Renommer la même personne ne change rien.
 */
export function setResponsibility(db: DB, ctx: Ctx, agencyId: string, userId: string | null, validFrom: string) {
  const open = db.responsibilities.filter((r) => r.agencyId === agencyId && !r.validTo);
  if (userId && open.length === 1 && open[0].userId === userId) return;
  open.forEach((r) => (r.validTo = addDays(validFrom, -1) < r.validFrom ? r.validFrom : addDays(validFrom, -1)));
  if (userId) db.responsibilities.push({ id: uid("rsp"), organizationId: ctx.organizationId!, agencyId, userId, responsibilityType: "AGENCY_MANAGER", primaryResponsibility: true, validFrom });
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
