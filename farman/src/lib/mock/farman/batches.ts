// Lots d'animaux : réception, installation, cycle de vie, coût (FarMan, /farman-api/batches).
import { allowedTransitions } from "@/lib/domain/rules";
import { todayISO } from "@/lib/format";
import { profileById } from "@/lib/domain/profiles";
import { requireProfile } from "./profiles";
import { checkPenFor, createBatch, subCode, type NewBatch } from "./lots";
import { pushNotification } from "../alerts";
import { uid } from "../util";
import { Refusal, refuse, audit, batchEvent, requireBatchInScope, requirePenInScope, defineHandlers, moveHeadcount } from "../core";

export const batchesHandlers = defineHandlers({
  "chickReceipt.create": (db, ctx, _r, _o, p) => {
    if (!(p.quantity > 0)) refuse("invalid_quantity");
    if (!(p.unitCost > 0)) refuse("cost_required");
    requireProfile(db, ctx, p.profileId, { enabled: true });
    const id = uid("chk");
    db.chickReceipts.push({ id, organizationId: ctx.organizationId!, agencyId: ctx.agencyId!, ...p, createdAt: new Date().toISOString() });
    for (const s of db.memberships.filter((m) => m.organizationId === ctx.organizationId && m.role === "agency_manager" && m.active)) {
      pushNotification(db, {
        organizationId: ctx.organizationId!,
        userId: s.userId,
        severity: "info",
        title: `Poussins reçus à installer (${p.quantity})`,
        titleEn: `Chicks received to install (${p.quantity})`,
        href: "/agence/lots/installer",
        dedupeKey: `chk:${id}`,
      });
    }
    audit(db, ctx, "chickReceipt.create", String(p.quantity));
    return { status: "confirmed", entityId: id };
  },
  "batch.install": (db, ctx, role, _op, p) => {
    const pen = requirePenInScope(db, ctx, role!, p.penId);
    const profile = requireProfile(db, ctx, p.profileId, { enabled: true });
    if (!(p.count > 0)) refuse("invalid_quantity");
    if (db.batches.some((b) => b.id === p.batchId)) refuse("duplicate");
    checkPenFor(db, pen, profile, p.count, p.waiverReason);
    let cost: number | null = null;
    let code: string | undefined;
    let inputs: NewBatch["inputs"] = [];
    // Quantité reçue pour ce lot : l'écart avec l'effectif installé (morts ou manquants au déballage)
    // entre au registre comme un ajustement, pour que la réception reste entièrement justifiée (4b.9).
    let received = p.count;
    if (p.allocationId) {
      // Part d'un plan de répartition (D9) : le responsable de l'agence destinataire la confirme ici.
      const a = db.allocations.find((x) => x.id === p.allocationId && x.organizationId === ctx.organizationId);
      if (!a || a.status !== "planned") return refuse("allocation_unavailable");
      if (a.agencyId !== pen.agencyId) refuse("allocation_other_agency");
      if (p.count > a.quantity) refuse("exceeds_received");
      const cr = db.chickReceipts.find((c) => c.id === a.receiptId)!;
      if (cr.profileId !== profile.id) refuse("pen_profile_mismatch");
      cost = a.quantity * cr.unitCost;
      a.status = "installed";
      a.batchId = p.batchId;
      // Les parts sont numérotées dans l'ordre d'installation : CHR-2026-016-1, CHR-2026-016-2…
      code = subCode(db, cr.code!, cr.id);
      received = a.quantity;
      inputs = [{ inputType: "receipt", inputId: cr.id, quantity: received, kind: "allocation" }];
      if (db.allocations.filter((x) => x.receiptId === cr.id).every((x) => x.status !== "planned")) cr.installedBatchId = p.batchId;
      p = { ...p, chickReceiptId: cr.id };
    } else if (p.chickReceiptId) {
      const cr = db.chickReceipts.find((c) => c.id === p.chickReceiptId && c.organizationId === ctx.organizationId);
      if (!cr) return refuse("not_found");
      if (db.allocations.some((x) => x.receiptId === cr.id && x.status !== "cancelled")) refuse("receipt_planned");
      if (cr.installedBatchId) refuse("already_installed");
      if (p.count > cr.quantity) refuse("exceeds_received");
      cost = cr.quantity * cr.unitCost;
      cr.installedBatchId = p.batchId;
      received = cr.quantity;
      inputs = [{ inputType: "receipt", inputId: cr.id, quantity: received, kind: "install" }];
    }
    const batch = createBatch(db, ctx, {
      id: p.batchId,
      profile,
      pen,
      breedId: p.breedId,
      hatchDate: p.hatchDate,
      hatchEstimated: p.hatchEstimated,
      count: received,
      name: p.name,
      origin: "purchase",
      purchaseCost: cost,
      chickReceiptId: p.chickReceiptId,
      allocationId: p.allocationId,
      code,
      entryKind: "entry",
      inputs,
      activityDate: todayISO(),
      detail: `${pen.name}${p.waiverReason ? ` · dérogation: ${p.waiverReason}` : ""}`,
    });
    if (received > p.count) moveHeadcount(db, ctx, batch, "adjustment", p.count - received, { activityDate: batch.installedAt, note: "Écart constaté à la réception (morts ou manquants)." }, false);
    return { status: "confirmed", entityId: batch.id };
  },
  "batch.changeState": (db, ctx, role, _op, p) => {
    const b = requireBatchInScope(db, ctx, role!, p.batchId);
    if (b.version !== p.version) throw new Refusal("version_conflict", "conflict", b.version);
    const profile = profileById(db, b.profileId);
    if (!profile || !allowedTransitions(profile, b.state).includes(p.to)) refuse("transition_not_allowed");
    const from = b.state;
    b.state = p.to;
    b.version++;
    batchEvent(db, ctx, b.id, "state_changed", `${from}→${p.to}`);
    audit(db, ctx, "batch.state", `${b.code} ${from}→${p.to}`);
    return { status: "confirmed", entityId: b.id };
  },
  "batch.reclassify": (db, ctx, role, _op, p) => {
    const b = requireBatchInScope(db, ctx, role!, p.batchId);
    const c = db.categories.find((x) => x.id === p.categoryId && x.organizationId === ctx.organizationId && x.profileId === b.profileId);
    if (!c) refuse("invalid_category");
    b.categoryId = c!.id;
    b.version++;
    batchEvent(db, ctx, b.id, "reclassified", c!.name);
    return { status: "confirmed", entityId: b.id };
  },
  "batch.completeCost": (db, ctx, _role, _op, p) => {
    const b = db.batches.find((x) => x.id === p.batchId && x.organizationId === ctx.organizationId);
    if (!b) refuse("not_found");
    if (!(p.cost >= 0)) refuse("cost_required");
    b!.purchaseCost = p.cost;
    batchEvent(db, ctx, b!.id, "cost_completed", String(p.cost));
    audit(db, ctx, "batch.cost", b!.code);
    return { status: "confirmed", entityId: b!.id };
  },
});
