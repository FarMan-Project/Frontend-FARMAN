// Simulated FarMan server (SY-01). Pure functions over a DB object so they are unit-testable.
import type { Batch, CommitResult, DB, Membership, Role, StockMovement } from "@/lib/domain/types";
import {
  allowedTransitions,
  availableCapacity,
  batchCode,
  categoryForAge,
  ageInDays,
  eggsBalanced,
  nextCmp,
  penOccupancy,
  validateReceiptCost,
} from "@/lib/domain/rules";
import { addDays, todayISO } from "@/lib/format";
import type { Command, JournalPayload } from "./commands";
import { PLATFORM_COMMANDS, PUBLIC_COMMANDS, SUPERVISOR_COMMANDS, USER_COMMANDS } from "./commands";
import { evaluateAlerts, ownersOf, pushNotification } from "./alerts";
import { hashContent, uid } from "./util";

export interface Ctx {
  userId: string | null;
  farmId: string | null;
}

export interface Envelope {
  operationId: string;
  command: Command;
}

class Refusal extends Error {
  constructor(
    public code: string,
    public status: "rejected" | "conflict" = "rejected",
    public serverVersion?: number,
  ) {
    super(code);
  }
}

const refuse = (code: string): never => {
  throw new Refusal(code);
};

export function membershipOf(db: DB, userId: string, farmId: string): Membership | undefined {
  return db.memberships.find((m) => m.userId === userId && m.farmId === farmId && m.active);
}

/** Pen ids a supervisor may act on today (direct or via line, FM-018). */
export function scopePenIds(db: DB, userId: string, farmId: string, date = todayISO()): string[] {
  const asg = db.assignments.filter(
    (a) => a.userId === userId && a.farmId === farmId && a.validFrom <= date && (!a.validTo || a.validTo >= date),
  );
  const penIds = new Set<string>();
  for (const a of asg) {
    if (a.penId) penIds.add(a.penId);
    if (a.lineId) db.pens.filter((p) => p.lineId === a.lineId).forEach((p) => penIds.add(p.id));
  }
  return [...penIds];
}

function audit(db: DB, ctx: Ctx, action: string, target: string) {
  db.audit.push({ id: uid("aud"), farmId: ctx.farmId ?? undefined, actor: ctx.userId ?? "public", action, target, at: new Date().toISOString() });
}

function anomaly(db: DB, farmId: string, operationId: string, kind: "insufficient_stock" | "expired_product" | "conflict", message: string) {
  db.anomalies.push({ id: uid("ano"), farmId, operationId, kind, message, at: new Date().toISOString(), status: "open" });
  for (const o of ownersOf(db, farmId)) {
    pushNotification(db, {
      farmId,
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
  let bal = db.balances.find((b) => b.itemId === m.itemId && b.farmId === m.farmId);
  if (!bal) {
    bal = { farmId: m.farmId, itemId: m.itemId, quantity: 0, cmp: 0 };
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

function addOutput(db: DB, farmId: string, product: Parameters<typeof outputRow>[2], qty: number) {
  outputRow(db, farmId, product).available += qty;
}

function outputRow(db: DB, farmId: string, product: DB["outputStock"][number]["product"]) {
  let row = db.outputStock.find((o) => o.farmId === farmId && o.product === product);
  if (!row) {
    row = { farmId, product, available: 0, blocked: 0 };
    db.outputStock.push(row);
  }
  return row;
}

function batchEvent(db: DB, ctx: Ctx, batchId: string, type: DB["batchEvents"][number]["type"], detail: string) {
  db.batchEvents.push({ id: uid("bev"), farmId: ctx.farmId!, batchId, type, detail, at: new Date().toISOString(), by: ctx.userId! });
}

function requireBatchInScope(db: DB, ctx: Ctx, role: Role, batchId: string): Batch {
  const b = db.batches.find((x) => x.id === batchId && x.farmId === ctx.farmId);
  if (!b) refuse("not_found");
  if (role === "supervisor" && !scopePenIds(db, ctx.userId!, ctx.farmId!).includes(b!.penId)) refuse("forbidden");
  return b!;
}

function requirePenInScope(db: DB, ctx: Ctx, role: Role, penId: string) {
  const p = db.pens.find((x) => x.id === penId && x.farmId === ctx.farmId);
  if (!p) refuse("not_found");
  if (role === "supervisor" && !scopePenIds(db, ctx.userId!, ctx.farmId!).includes(penId)) refuse("forbidden");
  return p!;
}

function withinWindow(db: DB, farmId: string, date: string) {
  const farm = db.farms.find((f) => f.id === farmId)!;
  const today = todayISO();
  if (date > today) refuse("future_date");
  if (date < addDays(today, -farm.settings.retroWindowDays)) refuse("outside_window");
}

function nextSeq(db: DB, key: string) {
  db.sequences[key] = (db.sequences[key] ?? 0) + 1;
  return db.sequences[key];
}

function recordJournal(db: DB, ctx: Ctx, role: Role, operationId: string, p: JournalPayload): CommitResult {
  const batch = requireBatchInScope(db, ctx, role, p.batchId);
  withinWindow(db, ctx.farmId!, p.activityDate);
  const base = {
    id: uid("jr"),
    farmId: ctx.farmId!,
    operationId,
    batchId: batch.id,
    penId: batch.penId,
    type: p.type,
    activityDate: p.activityDate,
    recordedAt: new Date().toISOString(),
    author: ctx.userId!,
  };
  let anomalyMsg: string | undefined;
  switch (p.type) {
    case "feed": {
      if (!p.feedItemId || !p.feedKg || p.feedKg <= 0) refuse("invalid_quantity");
      const bal = db.balances.find((b) => b.itemId === p.feedItemId && b.farmId === ctx.farmId);
      const mv = applyMovement(db, {
        farmId: ctx.farmId!,
        itemId: p.feedItemId!,
        type: "consumption",
        quantity: -p.feedKg!,
        batchId: batch.id,
        penId: batch.penId,
        sourceId: base.id,
        activityDate: p.activityDate,
        createdAt: base.recordedAt,
        createdBy: ctx.userId!,
      });
      if (!bal || bal.quantity < 0) {
        anomalyMsg = "insufficient_stock";
        anomaly(db, ctx.farmId!, operationId, "insufficient_stock", `Stock insuffisant: ${p.feedKg} kg déclarés pour ${batch.code}`);
      }
      db.journal.push({ ...base, feedItemId: p.feedItemId, feedKg: p.feedKg, valuedCost: p.feedKg! * mv.unitCost });
      break;
    }
    case "water":
      if (p.waterL === undefined) refuse("invalid_quantity");
      db.journal.push({ ...base, waterL: p.waterL });
      break;
    case "eggs": {
      const t = p.eggsTotal ?? -1;
      if (t < 0 || !eggsBalanced(t, p.eggsStandard ?? 0, p.eggsBroken ?? 0, p.eggsDowngraded ?? 0)) refuse("eggs_unbalanced");
      db.journal.push({ ...base, eggsTotal: t, eggsStandard: p.eggsStandard, eggsBroken: p.eggsBroken, eggsDowngraded: p.eggsDowngraded });
      // One output-stock movement per collection; broken eggs are a loss, not stock.
      addOutput(db, ctx.farmId!, "eggs_standard", p.eggsStandard ?? 0);
      addOutput(db, ctx.farmId!, "eggs_downgraded", p.eggsDowngraded ?? 0);
      break;
    }
    case "mortality": {
      const q = p.mortality ?? 0;
      if (q <= 0) refuse("invalid_quantity");
      if (!p.mortalityCauseId) refuse("cause_required");
      if (q > batch.currentCount) refuse("exceeds_headcount");
      batch.currentCount -= q;
      batch.version++;
      db.journal.push({ ...base, mortality: q, mortalityCauseId: p.mortalityCauseId });
      batchEvent(db, ctx, batch.id, "mortality", `${q}`);
      break;
    }
    case "weighing":
      if (!p.sampleSize || !p.sampleWeightKg || p.sampleSize <= 0 || p.sampleWeightKg <= 0) refuse("invalid_quantity");
      db.journal.push({ ...base, sampleSize: p.sampleSize, sampleWeightKg: p.sampleWeightKg, method: p.method });
      break;
    case "observation":
      if (!p.note || !p.note.trim()) refuse("note_required");
      db.journal.push({ ...base, note: p.note!.trim() });
      break;
  }
  return { status: "confirmed", entityId: base.id, anomaly: anomalyMsg };
}

type Handler = (db: DB, ctx: Ctx, role: Role | null, operationId: string, cmd: Command) => CommitResult;

const handlers: { [K in Command["type"]]: (db: DB, ctx: Ctx, role: Role | null, operationId: string, p: Extract<Command, { type: K }>["payload"]) => CommitResult } = {
  "journal.record": (db, ctx, role, op, p) => recordJournal(db, ctx, role!, op, p),

  "health.act": (db, ctx, role, op, p) => {
    const batch = requireBatchInScope(db, ctx, role!, p.batchId);
    withinWindow(db, ctx.farmId!, p.activityDate);
    if (!(p.dose > 0)) refuse("invalid_quantity");
    const id = uid("act");
    const lot = p.stockLotId ? db.stockLots.find((l) => l.id === p.stockLotId) : undefined;
    const mv = applyMovement(db, {
      farmId: ctx.farmId!,
      itemId: p.itemId,
      type: "consumption",
      quantity: -p.dose,
      batchId: batch.id,
      penId: batch.penId,
      sourceId: id,
      activityDate: p.activityDate,
      createdAt: new Date().toISOString(),
      createdBy: ctx.userId!,
    });
    let anomalyMsg: string | undefined;
    if (lot) lot.remaining -= p.dose;
    if (mv.balanceAfter < 0) {
      anomalyMsg = "insufficient_stock";
      anomaly(db, ctx.farmId!, op, "insufficient_stock", `Produit vétérinaire insuffisant pour ${batch.code}`);
    }
    if (lot && lot.expiry < p.activityDate) {
      anomalyMsg = "expired_product";
      anomaly(db, ctx.farmId!, op, "expired_product", `Produit périmé (${lot.manufacturerLot}) utilisé sur ${batch.code}`);
    }
    db.healthActs.push({
      id,
      farmId: ctx.farmId!,
      operationId: op,
      batchId: batch.id,
      dueId: p.dueId,
      itemId: p.itemId,
      stockLotId: p.stockLotId,
      dose: p.dose,
      activityDate: p.activityDate,
      note: p.note,
      author: ctx.userId!,
      recordedAt: new Date().toISOString(),
    });
    if (p.dueId) {
      const due = db.healthDues.find((d) => d.id === p.dueId);
      if (due) {
        due.status = "done";
        due.actId = id;
      }
    }
    batchEvent(db, ctx, batch.id, "health_act", db.items.find((i) => i.id === p.itemId)?.name ?? "");
    return { status: "confirmed", entityId: id, anomaly: anomalyMsg };
  },

  "loss.declare": (db, ctx, role, op, p) => {
    if (!p.causeId) refuse("cause_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    withinWindow(db, ctx.farmId!, p.activityDate);
    const farm = db.farms.find((f) => f.id === ctx.farmId)!;
    const id = uid("los");
    let valued = 0;
    let needsConfirm = false;
    if (p.lossType === "birds" || p.lossType === "theft" || p.lossType === "eggs_broken") {
      const batch = requireBatchInScope(db, ctx, role!, p.batchId ?? "");
      if (p.lossType !== "eggs_broken") {
        if (p.quantity > batch.currentCount) refuse("exceeds_headcount");
        needsConfirm = (p.quantity / Math.max(1, batch.currentCount)) * 100 > farm.settings.lossThresholdPct;
        batch.currentCount -= p.quantity;
        batch.version++;
        valued = p.quantity * ((batch.purchaseCost ?? 0) / Math.max(1, batch.initialCount));
        batchEvent(db, ctx, batch.id, "loss", `${p.quantity}`);
      } else {
        const row = outputRow(db, ctx.farmId!, "eggs_standard");
        row.available = Math.max(0, row.available - p.quantity);
        valued = p.quantity * 75;
      }
    } else {
      if (!p.itemId) refuse("item_required");
      const mv = applyMovement(db, {
        farmId: ctx.farmId!,
        itemId: p.itemId!,
        type: "adjustment",
        quantity: -p.quantity,
        sourceId: id,
        activityDate: p.activityDate,
        createdAt: new Date().toISOString(),
        createdBy: ctx.userId!,
      });
      valued = p.quantity * mv.unitCost;
    }
    db.losses.push({
      id,
      farmId: ctx.farmId!,
      operationId: op,
      type: p.lossType,
      quantity: p.quantity,
      batchId: p.batchId,
      itemId: p.itemId,
      causeId: p.causeId,
      note: p.note,
      needsOwnerConfirmation: needsConfirm,
      status: needsConfirm ? "awaiting_confirmation" : "recorded",
      valuedAmount: valued,
      activityDate: p.activityDate,
      author: ctx.userId!,
      recordedAt: new Date().toISOString(),
    });
    if (needsConfirm) {
      for (const o of ownersOf(db, ctx.farmId!)) {
        pushNotification(db, {
          farmId: ctx.farmId!,
          userId: o,
          severity: "critical",
          title: `Perte importante à confirmer (${p.quantity})`,
          titleEn: `Significant loss to confirm (${p.quantity})`,
          href: p.batchId ? `/proprietaire/lots/${p.batchId}` : "/proprietaire/tableau-de-bord",
          dedupeKey: `loss:${id}`,
        });
      }
    }
    return { status: "confirmed", entityId: id };
  },

  "batch.install": (db, ctx, role, op, p) => {
    const pen = requirePenInScope(db, ctx, role!, p.penId);
    if (pen.state !== "active") refuse("pen_unavailable");
    if (!(p.count > 0)) refuse("invalid_quantity");
    if (db.batches.some((b) => b.id === p.batchId)) refuse("duplicate");
    const available = availableCapacity(pen.capacity, penOccupancy(pen, db.batches));
    if (p.count > available && !p.waiverReason?.trim()) refuse("capacity_exceeded");
    let cost: number | null = null;
    if (p.chickReceiptId) {
      const cr = db.chickReceipts.find((c) => c.id === p.chickReceiptId && c.farmId === ctx.farmId);
      if (!cr) refuse("not_found");
      if (cr!.installedBatchId) refuse("already_installed");
      if (p.count > cr!.quantity) refuse("exceeds_received");
      cost = cr!.quantity * cr!.unitCost;
      cr!.installedBatchId = p.batchId;
    }
    const year = Number(todayISO().slice(0, 4));
    const seq = nextSeq(db, `${ctx.farmId}:${p.vocation}:${year}`);
    const age = ageInDays(p.hatchDate, todayISO());
    const cat = categoryForAge(db.categories.filter((c) => c.farmId === ctx.farmId), p.vocation, age);
    const batch: Batch = {
      id: p.batchId,
      farmId: ctx.farmId!,
      code: batchCode(p.vocation, year, seq),
      name: p.name || `Lot ${pen.name}`,
      vocation: p.vocation,
      breedId: p.breedId,
      hatchDate: p.hatchDate,
      hatchEstimated: p.hatchEstimated,
      origin: "purchase",
      chickReceiptId: p.chickReceiptId,
      initialCount: p.count,
      currentCount: p.count,
      categoryId: cat?.id ?? "",
      penId: pen.id,
      state: "installed",
      purchaseCost: cost,
      installedAt: todayISO(),
      version: 1,
    };
    db.batches.push(batch);
    batchEvent(db, ctx, batch.id, "installed", `${pen.name}${p.waiverReason ? ` · dérogation: ${p.waiverReason}` : ""}`);
    audit(db, ctx, "batch.install", batch.code);
    return { status: "confirmed", entityId: batch.id };
  },

  "batch.changeState": (db, ctx, role, _op, p) => {
    const b = requireBatchInScope(db, ctx, role!, p.batchId);
    if (b.version !== p.version) throw new Refusal("version_conflict", "conflict", b.version);
    if (!allowedTransitions(b.vocation, b.state).includes(p.to)) refuse("transition_not_allowed");
    const from = b.state;
    b.state = p.to;
    b.version++;
    batchEvent(db, ctx, b.id, "state_changed", `${from}→${p.to}`);
    audit(db, ctx, "batch.state", `${b.code} ${from}→${p.to}`);
    return { status: "confirmed", entityId: b.id };
  },

  "batch.reclassify": (db, ctx, role, _op, p) => {
    const b = requireBatchInScope(db, ctx, role!, p.batchId);
    const c = db.categories.find((x) => x.id === p.categoryId && x.farmId === ctx.farmId && x.vocation === b.vocation);
    if (!c) refuse("invalid_category");
    b.categoryId = c!.id;
    b.version++;
    batchEvent(db, ctx, b.id, "reclassified", c!.name);
    return { status: "confirmed", entityId: b.id };
  },

  "batch.completeCost": (db, ctx, _role, _op, p) => {
    const b = db.batches.find((x) => x.id === p.batchId && x.farmId === ctx.farmId);
    if (!b) refuse("not_found");
    if (!(p.cost >= 0)) refuse("cost_required");
    b!.purchaseCost = p.cost;
    batchEvent(db, ctx, b!.id, "cost_completed", String(p.cost));
    audit(db, ctx, "batch.cost", b!.code);
    return { status: "confirmed", entityId: b!.id };
  },

  "line.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const l = db.lines.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!l) refuse("not_found");
      if (p.archived && db.batches.some((b) => b.state !== "closed" && db.pens.some((pp) => pp.id === b.penId && pp.lineId === l!.id)))
        refuse("line_has_active_batch");
      Object.assign(l!, { name: p.name, vocation: p.vocation, description: p.description, archived: !!p.archived });
      audit(db, ctx, "line.update", p.name);
      return { status: "confirmed", entityId: l!.id };
    }
    const id = uid("ln");
    db.lines.push({ id, farmId: ctx.farmId!, name: p.name.trim(), vocation: p.vocation, description: p.description, archived: false });
    audit(db, ctx, "line.create", p.name);
    return { status: "confirmed", entityId: id };
  },

  "pen.save": (db, ctx, _r, _o, p) => {
    if (!db.lines.some((l) => l.id === p.lineId && l.farmId === ctx.farmId)) refuse("line_required");
    if (!(p.capacity > 0)) refuse("capacity_positive");
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const pen = db.pens.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!pen) refuse("not_found");
      if (p.version !== undefined && pen!.version !== p.version) throw new Refusal("version_conflict", "conflict", pen!.version);
      if (p.capacity < penOccupancy(pen!, db.batches)) refuse("capacity_below_occupancy");
      if (p.state !== pen!.state && (!p.reason || !p.reason.trim())) refuse("reason_required");
      Object.assign(pen!, { lineId: p.lineId, name: p.name, type: p.type, capacity: p.capacity, unit: p.unit, equipment: p.equipment, state: p.state });
      pen!.version++;
      audit(db, ctx, "pen.update", p.name);
      return { status: "confirmed", entityId: pen!.id };
    }
    const id = uid("pen");
    db.pens.push({ id, farmId: ctx.farmId!, lineId: p.lineId, name: p.name.trim(), type: p.type, capacity: p.capacity, unit: p.unit, equipment: p.equipment, state: "active", version: 1 });
    audit(db, ctx, "pen.create", p.name);
    return { status: "confirmed", entityId: id };
  },

  "category.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.minAgeDays < 0 || p.maxAgeDays < p.minAgeDays) refuse("invalid_range");
    if (p.id) {
      const c = db.categories.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!c) refuse("not_found");
      // Versioned: archive the old version, create a new one (history preserved).
      if (!p.archived) {
        c!.archived = true;
        const id = uid("cat");
        db.categories.push({ ...c!, ...p, id, version: c!.version + 1, archived: false });
        return { status: "confirmed", entityId: id };
      }
      c!.archived = true;
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cat");
    db.categories.push({ id, farmId: ctx.farmId!, name: p.name, vocation: p.vocation, minAgeDays: p.minAgeDays, maxAgeDays: p.maxAgeDays, minWeightG: p.minWeightG, maxWeightG: p.maxWeightG, version: 1, archived: false });
    return { status: "confirmed", entityId: id };
  },

  "breed.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const b = db.breeds.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!b) refuse("not_found");
      Object.assign(b!, { name: p.name, vocation: p.vocation, archived: !!p.archived });
      return { status: "confirmed", entityId: b!.id };
    }
    const id = uid("brd");
    db.breeds.push({ id, farmId: ctx.farmId!, name: p.name, vocation: p.vocation, archived: false });
    return { status: "confirmed", entityId: id };
  },

  "unit.save": (db, ctx, _r, _o, p) => {
    if (!p.code.trim() || !(p.toBase > 0)) refuse("invalid_unit");
    if (db.units.some((u) => u.farmId === ctx.farmId && u.code === p.code)) refuse("duplicate");
    const id = uid("unt");
    db.units.push({ id, farmId: ctx.farmId!, ...p });
    return { status: "confirmed", entityId: id };
  },

  "cause.save": (db, ctx, _r, _o, p) => {
    if (!p.label.trim() || p.appliesTo.length === 0) refuse("invalid_cause");
    if (p.id) {
      const c = db.lossCauses.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!c) refuse("not_found");
      Object.assign(c!, { label: p.label, appliesTo: p.appliesTo, archived: !!p.archived });
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cau");
    db.lossCauses.push({ id, farmId: ctx.farmId!, label: p.label, appliesTo: p.appliesTo, archived: false });
    return { status: "confirmed", entityId: id };
  },

  "farm.settings": (db, ctx, _r, _o, p) => {
    const f = db.farms.find((x) => x.id === ctx.farmId)!;
    if (!p.name.trim()) refuse("name_required");
    const s = p.settings;
    if (s.lossThresholdPct <= 0 || s.lateEntryDays < 1 || s.retroWindowDays < 0 || s.mortalityAlertPct <= 0) refuse("invalid_settings");
    f.name = p.name.trim();
    f.language = p.language;
    f.settings = { ...s };
    audit(db, ctx, "farm.settings", f.name);
    return { status: "confirmed", entityId: f.id };
  },

  "member.invite": (db, ctx, _r, _o, p) => {
    const contact = p.contact.trim().toLowerCase();
    if (!contact) refuse("contact_required");
    const existing = db.users.find((u) => u.email.toLowerCase() === contact || u.phone === contact);
    if (existing && db.memberships.some((m) => m.userId === existing.id && m.farmId === ctx.farmId && m.active)) refuse("already_member");
    if (existing) {
      db.memberships.push({ id: uid("mbr"), userId: existing.id, farmId: ctx.farmId!, role: p.role, active: true, since: todayISO() });
      setAssignments(db, ctx, existing.id, p.penIds, p.lineIds, p.validFrom);
      audit(db, ctx, "member.attach", existing.email);
      return { status: "confirmed", entityId: existing.id, message: "attached" };
    }
    const token = `inv-${uid().slice(0, 8)}`;
    db.invitations.push({ token, farmId: ctx.farmId!, role: p.role, contact, state: "pending", createdAt: new Date().toISOString(), invitedBy: ctx.userId! });
    // Pending assignments are stored on the invitation token via a placeholder user id.
    db.assignments.push(
      ...p.penIds.map((penId) => ({ id: uid("asg"), farmId: ctx.farmId!, userId: `pending:${token}`, penId, validFrom: p.validFrom })),
      ...p.lineIds.map((lineId) => ({ id: uid("asg"), farmId: ctx.farmId!, userId: `pending:${token}`, lineId, validFrom: p.validFrom })),
    );
    audit(db, ctx, "member.invite", contact);
    return { status: "confirmed", entityId: token, message: "invited" };
  },

  "assignment.set": (db, ctx, _r, _o, p) => {
    if (!membershipOf(db, p.userId, ctx.farmId!)) refuse("not_member");
    setAssignments(db, ctx, p.userId, p.penIds, p.lineIds, p.validFrom);
    audit(db, ctx, "assignment.set", p.userId);
    return { status: "confirmed", entityId: p.userId };
  },

  "member.deactivate": (db, ctx, _r, _o, p) => {
    const m = db.memberships.find((x) => x.id === p.membershipId && x.farmId === ctx.farmId);
    if (!m) refuse("not_found");
    if (!p.reason.trim()) refuse("reason_required");
    if (m!.userId === ctx.userId) refuse("cannot_deactivate_self");
    m!.active = false;
    m!.deactivatedReason = p.reason;
    const today = todayISO();
    db.assignments.filter((a) => a.userId === m!.userId && a.farmId === ctx.farmId && !a.validTo).forEach((a) => (a.validTo = addDays(today, -1)));
    audit(db, ctx, "member.deactivate", m!.userId);
    return { status: "confirmed", entityId: m!.id };
  },

  "item.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (db.items.some((i) => i.farmId === ctx.farmId && i.id !== p.id && i.name.toLowerCase() === p.name.trim().toLowerCase() && !i.archived))
      refuse("duplicate");
    if (p.alertThreshold < 0) refuse("invalid_threshold");
    if (p.id) {
      const it = db.items.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!it) refuse("not_found");
      Object.assign(it!, { name: p.name.trim(), category: p.category, unit: p.unit, alertThreshold: p.alertThreshold, archived: !!p.archived });
      return { status: "confirmed", entityId: it!.id };
    }
    const id = uid("itm");
    db.items.push({ id, farmId: ctx.farmId!, name: p.name.trim(), category: p.category, unit: p.unit, alertThreshold: p.alertThreshold, archived: false });
    db.balances.push({ farmId: ctx.farmId!, itemId: id, quantity: 0, cmp: 0 });
    return { status: "confirmed", entityId: id };
  },

  "supplier.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const s = db.suppliers.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!s) refuse("not_found");
      Object.assign(s!, { name: p.name.trim(), contact: p.contact, city: p.city, archived: !!p.archived });
      return { status: "confirmed", entityId: s!.id };
    }
    const id = uid("sup");
    db.suppliers.push({ id, farmId: ctx.farmId!, name: p.name.trim(), contact: p.contact, city: p.city, archived: false });
    return { status: "confirmed", entityId: id };
  },

  "receipt.create": (db, ctx, _r, _o, p) => {
    const item = db.items.find((i) => i.id === p.itemId && i.farmId === ctx.farmId && !i.archived);
    if (!item) refuse("item_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    const err = validateReceiptCost(p.unitCost, p.donation, p.donationReason);
    if (err) refuse(err);
    if (!db.suppliers.some((s) => s.id === p.supplierId && s.farmId === ctx.farmId)) refuse("supplier_required");
    if (item!.category === "veterinary" && (!p.manufacturerLot || !p.expiry)) refuse("lot_and_expiry_required");
    const id = uid("rcp");
    const now = new Date().toISOString();
    db.receipts.push({ id, farmId: ctx.farmId!, itemId: item!.id, quantity: p.quantity, unitCost: p.unitCost ?? 0, supplierId: p.supplierId, donation: p.donation, donationReason: p.donationReason, manufacturerLot: p.manufacturerLot, expiry: p.expiry, activityDate: p.activityDate, createdAt: now, createdBy: ctx.userId! });
    applyMovement(db, { farmId: ctx.farmId!, itemId: item!.id, type: "receipt", quantity: p.quantity, unitCost: p.unitCost ?? 0, sourceId: id, activityDate: p.activityDate, createdAt: now, createdBy: ctx.userId! });
    if (p.manufacturerLot && p.expiry) {
      db.stockLots.push({ id: uid("slt"), farmId: ctx.farmId!, itemId: item!.id, receiptId: id, manufacturerLot: p.manufacturerLot, expiry: p.expiry, remaining: p.quantity });
    }
    audit(db, ctx, "receipt.create", `${item!.name} ${p.quantity}`);
    return { status: "confirmed", entityId: id };
  },

  "chickReceipt.create": (db, ctx, _r, _o, p) => {
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    if (!(p.unitCost > 0)) refuse("cost_required");
    const id = uid("chk");
    db.chickReceipts.push({ id, farmId: ctx.farmId!, ...p, createdAt: new Date().toISOString() });
    for (const s of db.memberships.filter((m) => m.farmId === ctx.farmId && m.role === "supervisor" && m.active)) {
      pushNotification(db, {
        farmId: ctx.farmId!,
        userId: s.userId,
        severity: "info",
        title: `Poussins reçus à installer (${p.quantity})`,
        titleEn: `Chicks received to install (${p.quantity})`,
        href: "/superviseur/lots/installer",
        dedupeKey: `chk:${id}`,
      });
    }
    audit(db, ctx, "chickReceipt.create", String(p.quantity));
    return { status: "confirmed", entityId: id };
  },

  "customer.save": (db, ctx, _r, _o, p) => {
    if (!p.name.trim()) refuse("name_required");
    if (p.id) {
      const c = db.customers.find((x) => x.id === p.id && x.farmId === ctx.farmId);
      if (!c) refuse("not_found");
      Object.assign(c!, p);
      return { status: "confirmed", entityId: c!.id };
    }
    const id = uid("cus");
    db.customers.push({ id, farmId: ctx.farmId!, name: p.name.trim(), contact: p.contact, city: p.city });
    return { status: "confirmed", entityId: id };
  },

  "sale.create": (db, ctx, _r, op, p) => {
    if (!db.customers.some((c) => c.id === p.customerId && c.farmId === ctx.farmId)) refuse("customer_required");
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    if (!(p.unitPrice > 0)) refuse("price_required");
    if (p.source === "batch") {
      const b = db.batches.find((x) => x.id === p.batchId && x.farmId === ctx.farmId);
      if (!b) refuse("not_found");
      if (p.quantity > b!.currentCount) refuse("insufficient_stock");
      b!.currentCount -= p.quantity; // D-08: no fictitious output-stock entry
      b!.version++;
      batchEvent(db, ctx, b!.id, "sale", `${p.quantity}`);
    } else {
      const row = outputRow(db, ctx.farmId!, p.product);
      if (p.quantity > row.available) refuse("insufficient_stock");
      row.available -= p.quantity;
    }
    const id = uid("sal");
    db.sales.push({ id, farmId: ctx.farmId!, operationId: op, customerId: p.customerId, source: p.source, product: p.product, batchId: p.batchId, quantity: p.quantity, unitPrice: p.unitPrice, total: p.quantity * p.unitPrice, activityDate: p.activityDate, createdAt: new Date().toISOString(), createdBy: ctx.userId! });
    audit(db, ctx, "sale.create", `${p.product} ${p.quantity}`);
    return { status: "confirmed", entityId: id };
  },

  "notification.read": (db, ctx, _r, _o, p) => {
    db.notifications.filter((n) => n.userId === ctx.userId && p.ids.includes(n.id)).forEach((n) => (n.read = true));
    return { status: "confirmed" };
  },

  "alert.acknowledge": (db, ctx, _r, _o, p) => {
    const a = db.alerts.find((x) => x.id === p.alertId && x.farmId === ctx.farmId);
    if (!a) refuse("not_found");
    if (a!.status === "active") a!.status = "acknowledged"; // acknowledgement ≠ resolution
    db.notifications.filter((n) => n.alertId === a!.id && n.userId === ctx.userId).forEach((n) => (n.read = true));
    return { status: "confirmed", entityId: a!.id };
  },

  "profile.update": (db, ctx, _r, _o, p) => {
    const u = db.users.find((x) => x.id === ctx.userId);
    if (!u) refuse("not_found");
    if (!p.name.trim() || !/.+@.+\..+/.test(p.email)) refuse("invalid_profile");
    if (db.users.some((x) => x.id !== u!.id && x.email.toLowerCase() === p.email.toLowerCase())) refuse("email_taken");
    Object.assign(u!, { name: p.name.trim(), email: p.email.trim(), phone: p.phone.trim(), language: p.language });
    return { status: "confirmed", entityId: u!.id };
  },

  "farm.provision": (db, ctx, _r, _o, p) => {
    const dup = db.farms.find((f) => f.requestId === p.requestId);
    if (dup) return { status: "confirmed", entityId: dup.id, message: "duplicate" };
    if (!p.name.trim() || !p.ownerContact.trim()) refuse("fields_required");
    const id = uid("farm");
    const seq = nextSeq(db, "farm");
    const code = `FM-${String(seq + 10).padStart(3, "0")}`;
    const failed = !!p.simulateInviteFailure;
    db.farms.push({
      id,
      code,
      name: p.name.trim(),
      organisation: p.organisation.trim(),
      country: p.country,
      city: p.city,
      currency: "XAF",
      language: p.language,
      status: "pending_owner",
      ownerContact: p.ownerContact.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
      settings: defaultSettings(),
      requestId: p.requestId,
    });
    let token: string | undefined;
    if (!failed) {
      token = `inv-${uid().slice(0, 8)}`;
      db.invitations.push({ token, farmId: id, role: "owner", contact: p.ownerContact.trim().toLowerCase(), state: "pending", createdAt: new Date().toISOString(), invitedBy: ctx.userId! });
    }
    audit(db, ctx, "farm.provision", code);
    return { status: "confirmed", entityId: id, message: failed ? "invite_failed" : token };
  },

  "farm.setStatus": (db, ctx, _r, _o, p) => {
    const f = db.farms.find((x) => x.id === p.farmId);
    if (!f) refuse("not_found");
    if (!p.reason.trim()) refuse("reason_required");
    if (f!.status === "pending_owner") refuse("farm_pending");
    if (f!.status === p.to) return { status: "confirmed", entityId: f!.id };
    db.farmStatusChanges.push({ id: uid("fsc"), farmId: f!.id, from: f!.status, to: p.to, reason: p.reason, at: new Date().toISOString(), by: ctx.userId! });
    f!.status = p.to; // suspension ≠ deletion
    audit(db, ctx, `farm.${p.to}`, f!.code);
    return { status: "confirmed", entityId: f!.id };
  },

  "auth.register": (db, _ctx, _r, _o, p) => {
    const dup = db.farms.find((f) => f.requestId === p.requestId);
    if (dup) return { status: "confirmed", entityId: dup.id, message: "duplicate" };
    const email = p.email.trim().toLowerCase();
    if (!p.name.trim() || !/.+@.+\..+/.test(email) || p.password.length < 8 || !p.farmName.trim()) refuse("fields_required");
    if (db.users.some((u) => u.email.toLowerCase() === email)) refuse("email_taken");
    const userId = uid("usr");
    const farmId = uid("farm");
    const now = new Date().toISOString();
    db.users.push({ id: userId, name: p.name.trim(), email, phone: p.phone.trim(), password: p.password, platformRole: "user", language: p.language, createdAt: now });
    const seq = nextSeq(db, "farm");
    db.farms.push({
      id: farmId,
      code: `FM-${String(seq + 10).padStart(3, "0")}`,
      name: p.farmName.trim(),
      organisation: p.farmName.trim(),
      country: p.country,
      city: p.city,
      currency: "XAF",
      language: p.language,
      status: "active",
      ownerContact: email,
      createdAt: now,
      settings: defaultSettings(),
      requestId: p.requestId,
    });
    db.memberships.push({ id: uid("mbr"), userId, farmId, role: "owner", active: true, since: todayISO() });
    db.units.push(...defaultUnits(farmId));
    return { status: "confirmed", entityId: farmId, message: userId };
  },

  "invitation.accept": (db, _ctx, _r, _o, p) => {
    const inv = db.invitations.find((i) => i.token === p.token);
    if (!inv) refuse("invitation_invalid");
    if (inv!.state === "expired") refuse("invitation_expired");
    if (inv!.state === "used") refuse("invitation_used");
    let user = db.users.find((u) => u.email.toLowerCase() === inv!.contact || u.phone === inv!.contact);
    if (!user) {
      if (p.password.length < 8 || !p.name.trim()) refuse("fields_required");
      user = { id: uid("usr"), name: p.name.trim(), email: inv!.contact.includes("@") ? inv!.contact : `${inv!.contact}@tel.farman.cm`, phone: inv!.contact.includes("@") ? "" : inv!.contact, password: p.password, platformRole: "user", language: "fr", createdAt: new Date().toISOString() };
      db.users.push(user);
    }
    if (db.memberships.some((m) => m.userId === user!.id && m.farmId === inv!.farmId && m.active)) refuse("already_member");
    db.memberships.push({ id: uid("mbr"), userId: user.id, farmId: inv!.farmId, role: inv!.role, active: true, since: todayISO() });
    db.assignments.filter((a) => a.userId === `pending:${inv!.token}`).forEach((a) => (a.userId = user!.id));
    inv!.state = "used";
    const farm = db.farms.find((f) => f.id === inv!.farmId)!;
    if (inv!.role === "owner" && farm.status === "pending_owner") {
      farm.status = "active";
      if (!db.units.some((u) => u.farmId === farm.id)) db.units.push(...defaultUnits(farm.id));
    }
    return { status: "confirmed", entityId: inv!.farmId, message: user.id };
  },

  "invitation.decline": (db, _c, _r, _o, p) => {
    const inv = db.invitations.find((i) => i.token === p.token && i.state === "pending");
    if (!inv) refuse("invitation_invalid");
    inv!.state = "expired";
    return { status: "confirmed" };
  },

  "contact.submit": (db, _c, _r, _o, p) => {
    if (!p.name.trim() || !p.contact.trim() || !p.message.trim()) refuse("fields_required");
    const id = uid("ctc");
    db.contactRequests.push({ id, ...p, at: new Date().toISOString() });
    return { status: "confirmed", entityId: id };
  },
};

function setAssignments(db: DB, ctx: Ctx, userId: string, penIds: string[], lineIds: string[], validFrom: string) {
  // Reassignment closes previous open assignments (PR-02 step 4).
  db.assignments
    .filter((a) => a.userId === userId && a.farmId === ctx.farmId && !a.validTo)
    .forEach((a) => (a.validTo = addDays(validFrom, -1) < a.validFrom ? a.validFrom : addDays(validFrom, -1)));
  db.assignments.push(
    ...penIds.map((penId) => ({ id: uid("asg"), farmId: ctx.farmId!, userId, penId, validFrom })),
    ...lineIds.map((lineId) => ({ id: uid("asg"), farmId: ctx.farmId!, userId, lineId, validFrom })),
  );
}

export function defaultSettings() {
  return { lossThresholdPct: 2, lateEntryDays: 1, retroWindowDays: 7, downgradedEggsPolicy: "output_class" as const, mortalityAlertPct: 0.5 };
}

export function defaultUnits(farmId: string) {
  return [
    { id: uid("unt"), farmId, code: "kg", label: "Kilogramme", dimension: "mass" as const, toBase: 1 },
    { id: uid("unt"), farmId, code: "sac50", label: "Sac de 50 kg", dimension: "mass" as const, toBase: 50 },
    { id: uid("unt"), farmId, code: "L", label: "Litre", dimension: "volume" as const, toBase: 1 },
    { id: uid("unt"), farmId, code: "u", label: "Unité", dimension: "count" as const, toBase: 1 },
    { id: uid("unt"), farmId, code: "plateau", label: "Plateau de 30", dimension: "count" as const, toBase: 30 },
    { id: uid("unt"), farmId, code: "dose", label: "Dose", dimension: "count" as const, toBase: 1 },
  ];
}

/** R1: resolve the caller's authority; never trust a client-supplied farm id. */
function authorize(db: DB, ctx: Ctx, type: Command["type"]): Role | null {
  if (PUBLIC_COMMANDS.includes(type)) return null;
  const user = ctx.userId ? db.users.find((u) => u.id === ctx.userId) : undefined;
  if (!user) refuse("unauthenticated");
  if (PLATFORM_COMMANDS.includes(type)) {
    if (user!.platformRole !== "superadmin") refuse("forbidden");
    return null;
  }
  if (user!.platformRole === "superadmin") refuse("forbidden"); // super-admin never touches farming data
  if (USER_COMMANDS.includes(type) && !ctx.farmId) return null;
  if (!ctx.farmId) refuse("forbidden");
  const farm = db.farms.find((f) => f.id === ctx.farmId);
  if (!farm) refuse("forbidden");
  if (farm!.status === "suspended") refuse("farm_suspended");
  const m = membershipOf(db, user!.id, ctx.farmId!);
  if (!m) refuse("forbidden");
  if (m!.role === "supervisor" && !SUPERVISOR_COMMANDS.includes(type)) refuse("forbidden");
  return m!.role;
}

/**
 * SY-01 pipeline: authorize (R1) → dedupe on (farm, operationId, hash) (R2) →
 * handler re-checks capacity/stock/rights at commit (R5) → persist → acknowledge.
 */
export function commit(db: DB, ctx: Ctx, env: Envelope): CommitResult {
  const hash = hashContent(env.command);
  const scope = ctx.farmId ?? "platform";
  const prior = db.serverOps.find((o) => o.farmId === scope && o.operationId === env.operationId);
  if (prior) {
    if (prior.hash === hash) return prior.result;
    return { status: "conflict", message: "operation_id_reused", serverRecordedAt: prior.at };
  }
  let result: CommitResult;
  try {
    const role = authorize(db, ctx, env.command.type);
    const h = handlers[env.command.type] as unknown as (db: DB, ctx: Ctx, role: Role | null, op: string, p: unknown) => CommitResult;
    result = h(db, ctx, role, env.operationId, env.command.payload);
    if (ctx.farmId) evaluateAlerts(db, ctx.farmId);
  } catch (e) {
    if (e instanceof Refusal) {
      result = { status: e.status, message: e.code, serverVersion: e.serverVersion };
      if (e.status === "conflict" && ctx.farmId) anomaly(db, ctx.farmId, env.operationId, "conflict", e.code);
    } else throw e;
  }
  // Refusals for auth are not stored so the same op can be retried after login.
  if (result.message !== "unauthenticated") db.serverOps.push({ farmId: scope, operationId: env.operationId, hash, result, at: new Date().toISOString() });
  return result;
}

export type { Handler };
