// Lots d'animaux : réception, installation, cycle de vie, coût (FarMan, /farman-api/batches).
import type { Batch, HealthDue } from "@/lib/domain/types";
import { allowedTransitions, availableCapacity, batchCode, categoryForAge, ageInDays, penOccupancy } from "@/lib/domain/rules";
import { addDays, todayISO } from "@/lib/format";
import { profileIdOf } from "@/lib/domain/spaces";
import { profileById } from "@/lib/domain/profiles";
import { requireProfile } from "./profiles";
import { pushNotification } from "../alerts";
import { uid } from "../util";
import { Refusal, refuse, audit, batchEvent, requireBatchInScope, requirePenInScope, nextSeq, defineHandlers } from "../core";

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
  "batch.install": (db, ctx, role, op, p) => {
    const pen = requirePenInScope(db, ctx, role!, p.penId);
    if (pen.state !== "active") refuse("pen_unavailable");
    const profile = requireProfile(db, ctx, p.profileId, { enabled: true });
    // Un enclos rattaché à un profil n'accueille que des lots de ce profil (pas de porcs dans un poulailler).
    const penProfile = profileIdOf(db, pen);
    if (penProfile && penProfile !== profile.id) refuse("pen_profile_mismatch");
    if (!(p.count > 0)) refuse("invalid_quantity");
    if (db.batches.some((b) => b.id === p.batchId)) refuse("duplicate");
    const available = availableCapacity(pen.capacity, penOccupancy(pen, db.batches));
    if (p.count > available && !p.waiverReason?.trim()) refuse("capacity_exceeded");
    let cost: number | null = null;
    if (p.chickReceiptId) {
      const cr = db.chickReceipts.find((c) => c.id === p.chickReceiptId && c.organizationId === ctx.organizationId);
      if (!cr) refuse("not_found");
      if (cr!.installedBatchId) refuse("already_installed");
      if (p.count > cr!.quantity) refuse("exceeds_received");
      cost = cr!.quantity * cr!.unitCost;
      cr!.installedBatchId = p.batchId;
    }
    const year = Number(todayISO().slice(0, 4));
    const seq = nextSeq(db, `${ctx.organizationId}:${profile.codePrefix}:${year}`);
    const age = ageInDays(p.hatchDate, todayISO());
    const cat = categoryForAge(db.categories.filter((c) => c.organizationId === ctx.organizationId), profile.id, age);
    const batch: Batch = {
      id: p.batchId,
      organizationId: ctx.organizationId!,
      agencyId: pen.agencyId,
      code: batchCode(profile.codePrefix, year, seq),
      name: p.name || `${profile.vocabulary.batch.fr.charAt(0).toUpperCase()}${profile.vocabulary.batch.fr.slice(1)} ${pen.name}`,
      profileId: profile.id,
      profileVersion: profile.version,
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
    // Protocole sanitaire du profil : une échéance par acte encore à venir à l'installation.
    for (const step of profile.healthPlan) {
      const dueDate = addDays(p.hatchDate, step.day);
      if (dueDate < batch.installedAt) continue;
      const item = db.items.find((i) => i.organizationId === ctx.organizationId && !i.archived && i.name === step.product);
      const due: HealthDue = { id: uid("due"), organizationId: ctx.organizationId!, batchId: batch.id, label: step.label.fr, ageDay: step.day, dueDate, productItemId: item?.id ?? "", status: "expected" };
      db.healthDues.push(due);
    }
    batchEvent(db, ctx, batch.id, "installed", `${pen.name}${p.waiverReason ? ` · dérogation: ${p.waiverReason}` : ""}`);
    audit(db, ctx, "batch.install", batch.code);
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
