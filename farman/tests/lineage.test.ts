import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import type { Batch, DB, HeadcountKind, Pen } from "@/lib/domain/types";
import { headcountOf, headcountTerms, rootsOf, traceBackward, traceForward } from "@/lib/domain/lineage";
import { rng } from "@/lib/mock/util";
import { addDays, todayISO } from "@/lib/format";

// FarMan v2, phase 4b : parcours du lot, effectif calculé et traçabilité.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command) => commit(db, ctx, { operationId: `p4b-${++seq}`, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const today = todayISO();

let nord: string;
let owner: Ctx;
let sup: Ctx;
let sup2: Ctx;
const agency = (code: string) => db.agencies.find((a) => a.code === code)!.id;
const pen = (name: string) => db.spaces.find((s) => s.organizationId === nord && s.name === name) as Pen;
const byCode = (code: string) => db.batches.find((b) => b.organizationId === nord && b.code === code)!;
const byId = (id: string) => db.batches.find((b) => b.id === id)!;
const v = (id: string) => byId(id).version;

/** Sorties définitives d'un lot (hors scissions et fusions, qui ne font que déplacer des animaux). */
const EXITS: HeadcountKind[] = ["death", "loss", "theft", "sale", "slaughter", "cull", "adjustment"];
const exitsOf = (batchId: string) => db.headcount.filter((m) => m.batchId === batchId && EXITS.includes(m.kind)).reduce((s, m) => s - m.quantity, 0);

/**
 * Ce que sont devenus les animaux d'une réception ou d'un lot : présents dans ses descendants, plus tout
 * ce qui en est sorti. Les naissances ne comptent pas : une portée n'est pas une part de la truie.
 */
function accounted(...froms: { type: "receipt" | "batch"; id: string }[]) {
  const ids = new Set<string>();
  for (const from of froms) {
    if (from.type === "batch") ids.add(from.id);
    for (const n of traceForward(db, from)) if (n.kind !== "birth") ids.add(n.id);
  }
  return [...ids].reduce((s, id) => s + byId(id).currentCount + exitsOf(id), 0);
}

function expectLedgerConsistent() {
  for (const b of db.batches) {
    expect(b.currentCount, b.code).toBeGreaterThanOrEqual(0);
    expect(b.currentCount, b.code).toBe(headcountOf(db, b.id));
  }
}

beforeEach(() => {
  db = buildSeed();
  nord = db.organizations.find((o) => o.code === "FM-001")!.id;
  owner = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: nord };
  sup = { userId: user(DEMO_ACCOUNTS.agencyManager), organizationId: nord };
  sup2 = { userId: user(DEMO_ACCOUNTS.agencyManager2), organizationId: nord };
});

describe("4b.8 · effectif calculé", () => {
  it("derives every seeded headcount from its movements", () => {
    expectLedgerConsistent();
    const chr12 = byCode("CHR-2026-012");
    const terms = headcountTerms(db, chr12.id);
    expect(terms.entry).toBe(790);
    expect(terms.theft).toBe(-35);
    expect(Object.values(terms).reduce((s, x) => s + x!, 0)).toBe(chr12.currentCount);
  });

  it("feeds the ledger from the journal, losses and sales", () => {
    const b = byCode("PON-2026-004");
    const before = b.currentCount;
    const cause = db.lossCauses.find((c) => c.organizationId === nord)!.id;
    expect(run(sup, { type: "journal.record", payload: { batchId: b.id, penId: b.penId, activityDate: today, type: "mortality", mortality: 3, mortalityCauseId: cause } }).status).toBe("confirmed");
    expect(run(sup, { type: "loss.declare", payload: { lossType: "theft", quantity: 2, batchId: b.id, causeId: cause, note: "Vol", activityDate: today } }).status).toBe("confirmed");
    const customerId = db.customers.find((c) => c.organizationId === nord)!.id;
    expect(run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "culled_hens", batchId: b.id, quantity: 5, unitPrice: 2500, activityDate: today } }).status).toBe("confirmed");
    expect(b.currentCount).toBe(before - 10);
    expect(headcountTerms(db, b.id)).toMatchObject({ death: expect.any(Number), theft: -2, sale: -5 });
    expectLedgerConsistent();
  });

  it("never goes negative, whatever the order of movements", () => {
    const r = rng(42);
    const cause = db.lossCauses.find((c) => c.organizationId === nord)!.id;
    const customerId = db.customers.find((c) => c.organizationId === nord)!.id;
    const root = byCode("CHR-2026-014");
    const pens = ["Bâtiment C2", "Bâtiment C3", "Enclos Soa 2"].map((n) => pen(n).id);
    for (let i = 0; i < 150; i++) {
      const open = db.batches.filter((b) => b.state !== "closed" && b.profileId === root.profileId && pens.includes(b.penId));
      const b = open[Math.floor(r() * open.length)];
      const q = 1 + Math.floor(r() * (b.currentCount + 20)); // parfois plus que l'effectif : refus attendu
      const pick = Math.floor(r() * 5);
      if (pick === 0) run(sup, { type: "journal.record", payload: { batchId: b.id, penId: b.penId, activityDate: today, type: "mortality", mortality: q, mortalityCauseId: cause } });
      else if (pick === 1) run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "broilers", batchId: b.id, quantity: q, unitPrice: 3000, activityDate: today } });
      else if (pick === 2) run(owner, { type: "batch.split", payload: { batchId: b.id, version: b.version, activityDate: today, parts: [{ penId: pens[Math.floor(r() * pens.length)], quantity: q }] } });
      else if (pick === 3) {
        const other = open.find((x) => x.id !== b.id);
        if (other) run(owner, { type: "batch.merge", payload: { targetBatchId: b.id, version: b.version, sourceBatchIds: [other.id], activityDate: today } });
      } else run(owner, { type: "batch.exit", payload: { batchId: b.id, kind: "cull", product: "broilers", quantity: q, activityDate: today } });
      expectLedgerConsistent();
    }
    // Tout ce qui est parti de CHR-2026-014 se retrouve dans ses sous-lots ou dans ses sorties.
    expect(accounted({ type: "batch", id: root.id })).toBe(root.initialCount);
  });
});

describe("4b.2 · répartition entre agences (D9)", () => {
  const receipt = () => db.chickReceipts.find((c) => c.organizationId === nord && !c.installedBatchId)!;
  const plan = (parts: { agencyId: string; quantity: number }[]): Command => ({ type: "receipt.plan", payload: { receiptId: receipt().id, parts } });
  const install = (ctx: Ctx, allocationId: string, penName: string, count: number, batchId: string) => {
    const cr = receipt();
    return run(ctx, { type: "batch.install", payload: { batchId, allocationId, profileId: cr.profileId, breedId: cr.breedId, hatchDate: today, hatchEstimated: false, count, penId: pen(penName).id, name: "" } });
  };

  it("plans, installs and traces a receipt across two agencies", () => {
    const hq = agency("FM-001-SIEGE");
    const soa = agency("FM-001-SOA");
    expect(run(sup, plan([{ agencyId: hq, quantity: 600 }])).message).toBe("forbidden");
    expect(run(owner, plan([{ agencyId: agency("FM-001-DEP"), quantity: 100 }])).message).toBe("depot_no_pens");
    expect(run(owner, plan([{ agencyId: hq, quantity: 700 }, { agencyId: soa, quantity: 400 }])).message).toBe("exceeds_received");
    expect(run(owner, plan([{ agencyId: hq, quantity: 600 }, { agencyId: soa, quantity: 400 }])).status).toBe("confirmed");
    const cr = receipt();
    expect(cr.code).toMatch(/^CHR-\d{4}-016$/);
    const [aHq, aSoa] = db.allocations.filter((a) => a.receiptId === cr.id && a.status === "planned");
    // Chaque responsable est prévenu de sa part.
    expect(db.notifications.some((n) => n.userId === sup2.userId && n.dedupeKey === `alc:${aSoa.id}`)).toBe(true);
    // Une direct installation n'est plus possible : la réception est répartie.
    expect(run(sup, { type: "batch.install", payload: { batchId: "b-direct", chickReceiptId: cr.id, profileId: cr.profileId, breedId: cr.breedId, hatchDate: today, hatchEstimated: false, count: 100, penId: pen("Bâtiment C3").id, name: "" } }).message).toBe("receipt_planned");

    // Capacité vérifiée à la validation (R5), puis installation de chaque part par son responsable.
    expect(install(sup, aHq.id, "Enclos C1", 600, "b-hq").message).toBe("capacity_exceeded");
    expect(install(sup2, aHq.id, "Enclos Soa 2", 600, "b-hq").message).toBe("allocation_other_agency");
    expect(install(sup, aHq.id, "Bâtiment C3", 600, "b-hq").status).toBe("confirmed");
    expect(install(sup, aHq.id, "Bâtiment C3", 600, "b-hq2").message).toBe("allocation_unavailable");
    expect(cr.installedBatchId).toBeUndefined();
    expect(install(sup2, aSoa.id, "Enclos Soa 2", 396, "b-soa").status).toBe("confirmed");
    expect(cr.installedBatchId).toBe("b-soa");
    expect(byId("b-hq").code).toBe(`${cr.code}-1`);
    expect(byId("b-soa")).toMatchObject({ code: `${cr.code}-2`, agencyId: soa, initialCount: 400, currentCount: 396 });
    expect(headcountTerms(db, "b-soa")).toEqual({ entry: 400, adjustment: -4 });

    // Chemin croisé : 150 sujets du siège partent à Soa et rejoignent la part de Soa, qui en vend 100.
    expect(run(owner, { type: "batch.split", payload: { batchId: "b-hq", version: v("b-hq"), activityDate: today, parts: [{ penId: pen("Enclos Soa 2").id, quantity: 150 }] } }).status).toBe("confirmed");
    const sub = db.batches.find((b) => b.code === `${cr.code}-1-1`)!;
    expect(sub).toMatchObject({ origin: "split", agencyId: soa, currentCount: 150, purchaseCost: 150 * cr.unitCost });
    expect(byId("b-hq").purchaseCost).toBe(450 * cr.unitCost);
    expect(run(sup2, { type: "batch.merge", payload: { targetBatchId: "b-soa", version: v("b-soa"), sourceBatchIds: [sub.id], activityDate: today } }).status).toBe("confirmed");
    expect(sub.state).toBe("closed");
    expect(byId("b-soa").currentCount).toBe(546);
    const customerId = db.customers.find((c) => c.organizationId === nord)!.id;
    const sale = run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "broilers", batchId: "b-soa", quantity: 100, unitPrice: 3200, activityDate: today } });
    expect(sale.status).toBe("confirmed");
    expect(run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "broilers", batchId: sub.id, quantity: 1, unitPrice: 3200, activityDate: today } }).message).toBe("already_closed");

    // Sous-lots + sorties = lot d'origine.
    expect(accounted({ type: "receipt", id: cr.id })).toBe(cr.quantity);
    expectLedgerConsistent();

    // Descendre : de la réception à toutes ses parts, puis à leurs ventes.
    const forward = traceForward(db, { type: "receipt", id: cr.id });
    expect(forward.map((n) => byId(n.id).code).sort()).toEqual([`${cr.code}-1`, `${cr.code}-1-1`, `${cr.code}-2`]);
    const sales = db.sales.filter((s) => forward.some((n) => n.id === s.batchId));
    expect(sales.map((s) => s.id)).toEqual([sale.entityId]);
    // Remonter : du sous-lot à la réception.
    expect(traceBackward(db, sub.id)).toEqual([
      { type: "batch", id: "b-hq", quantity: 150, kind: "split", depth: 1 },
      { type: "receipt", id: cr.id, quantity: 600, kind: "allocation", depth: 2 },
    ]);
    expect(rootsOf(db, "b-soa")).toEqual([{ type: "receipt", id: cr.id }]);
  });

  it("replaces the planned shares while they are not installed", () => {
    const hq = agency("FM-001-SIEGE");
    run(owner, plan([{ agencyId: hq, quantity: 1000 }]));
    const first = db.allocations.find((a) => a.status === "planned")!;
    expect(run(owner, plan([{ agencyId: hq, quantity: 500 }, { agencyId: agency("FM-001-SOA"), quantity: 500 }])).status).toBe("confirmed");
    expect(first.status).toBe("cancelled");
    expect(db.allocations.filter((a) => a.status === "planned").map((a) => a.quantity)).toEqual([500, 500]);
  });
});

describe("4b.3 · mouvements", () => {
  it("transfers a whole batch to another agency without touching its headcount", () => {
    const b = byCode("CHR-2026-014");
    const count = b.currentCount;
    const movements = db.headcount.length;
    expect(run(owner, { type: "batch.transfer", payload: { batchId: b.id, version: b.version, penId: b.penId, activityDate: today } }).message).toBe("same_pen");
    expect(run(owner, { type: "batch.transfer", payload: { batchId: b.id, version: b.version, penId: pen("Enclos Soa 1").id, activityDate: today } }).message).toBe("capacity_exceeded");
    expect(run(owner, { type: "batch.transfer", payload: { batchId: b.id, version: b.version, penId: pen("Bâtiment C3").id, activityDate: today } }).status).toBe("confirmed");
    expect(b).toMatchObject({ penId: pen("Bâtiment C3").id, currentCount: count });
    expect(db.headcount.length).toBe(movements);
    expect(db.batchEvents.some((e) => e.batchId === b.id && e.type === "transferred")).toBe(true);
  });

  it("refuses merges across profiles and splits beyond the headcount", () => {
    const broiler = byCode("CHR-2026-014");
    const layer = byCode("PON-2026-004");
    expect(run(owner, { type: "batch.merge", payload: { targetBatchId: broiler.id, version: broiler.version, sourceBatchIds: [layer.id], activityDate: today } }).message).toBe("profile_mismatch");
    expect(run(owner, { type: "batch.merge", payload: { targetBatchId: broiler.id, version: broiler.version, sourceBatchIds: [broiler.id], activityDate: today } }).message).toBe("invalid_merge");
    expect(run(owner, { type: "batch.split", payload: { batchId: broiler.id, version: broiler.version, activityDate: today, parts: [{ penId: pen("Bâtiment C3").id, quantity: broiler.currentCount + 1 }] } }).message).toBe("exceeds_headcount");
    expect(run(owner, { type: "batch.split", payload: { batchId: broiler.id, version: broiler.version - 1, activityDate: today, parts: [{ penId: pen("Bâtiment C3").id, quantity: 1 }] } }).message).toBe("version_conflict");
  });
});

describe("4b.4 · 4b.5 · porc : mise bas, sevrage, animaux identifiés", () => {
  const sows = () => byCode("PRC-2026-001");
  const tag = (t: string) => db.animals.find((a) => a.organizationId === nord && a.tag === t)!;

  it("seeds six tagged sows and the litter of T-03, linked to its mother", () => {
    const litter = byCode("PRC-2026-002");
    expect(db.animals.filter((a) => a.batchId === sows().id && a.status === "present")).toHaveLength(6);
    expect(litter).toMatchObject({ origin: "birth", motherAnimalId: tag("T-03").id, initialCount: 12, currentCount: 11 });
    expect(traceBackward(db, litter.id)).toEqual([{ type: "batch", id: sows().id, quantity: 12, kind: "birth", depth: 1 }]);
  });

  it("follows piglets from farrowing to the fattening sale and closes with a sanitary break", () => {
    const cause = db.lossCauses.find((c) => c.organizationId === nord)!.id;
    expect(run(sup, { type: "batch.farrow", payload: { batchId: byCode("CHR-2026-014").id, motherAnimalId: tag("T-01").id, bornAlive: 10, stillborn: 0, activityDate: today } }).message).toBe("event_not_in_profile");
    const farrow = run(sup, { type: "batch.farrow", payload: { batchId: sows().id, motherAnimalId: tag("T-01").id, bornAlive: 10, stillborn: 1, activityDate: addDays(today, -3) } });
    expect(farrow.status).toBe("confirmed");
    const litter = byId(farrow.entityId!);
    expect(litter).toMatchObject({ code: "PRC-2026-003", name: "Portée T-01", origin: "birth", currentCount: 10, purchaseCost: 0 });
    expect(headcountTerms(db, litter.id)).toEqual({ birth: 10 });
    // Le protocole sanitaire du profil s'applique à la portée.
    expect(db.healthDues.filter((d) => d.batchId === litter.id).map((d) => d.ageDay)).toEqual([3, 21, 60, 120]);
    run(sup, { type: "journal.record", payload: { batchId: litter.id, penId: litter.penId, activityDate: today, type: "mortality", mortality: 1, mortalityCauseId: cause } });

    // Sevrage : deux portées forment une bande en post-sevrage, les portées sont clôturées.
    const t03 = byCode("PRC-2026-002");
    expect(run(sup, { type: "batch.wean", payload: { batchIds: [byCode("CHR-2026-014").id], penId: pen("Post-sevrage").id, activityDate: today } }).message).toBe("event_not_in_profile");
    const wean = run(sup, { type: "batch.wean", payload: { batchIds: [t03.id, litter.id], penId: pen("Post-sevrage").id, activityDate: today, name: "Bande post-sevrage 1" } });
    expect(wean.status).toBe("confirmed");
    const band = byId(wean.entityId!);
    expect(band).toMatchObject({ code: "PRC-2026-004", origin: "weaning", currentCount: 20, hatchEstimated: true });
    expect(band.hatchDate > t03.hatchDate && band.hatchDate < litter.hatchDate).toBe(true);
    expect([t03.state, litter.state]).toEqual(["closed", "closed"]);
    expect(t03.closing).toMatchObject({ terms: { birth: 12, death: -1, merge_out: -11 } });

    // Engraissement, vente et abattage.
    expect(run(sup, { type: "batch.transfer", payload: { batchId: band.id, version: band.version, penId: pen("Engraissement").id, activityDate: today } }).status).toBe("confirmed");
    const customerId = db.customers.find((c) => c.organizationId === nord)!.id;
    expect(run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "fattening_pigs", batchId: band.id, quantity: 12, unitPrice: 120000, activityDate: today } }).status).toBe("confirmed");
    const stock = () => db.outputStock.filter((o) => o.organizationId === nord && o.product === "fattening_pigs").reduce((s, o) => s + o.available, 0);
    const before = stock();
    expect(run(sup, { type: "batch.exit", payload: { batchId: band.id, kind: "slaughter", product: "eggs_standard", quantity: 8, activityDate: today } }).message).toBe("invalid_product");
    expect(run(sup, { type: "batch.exit", payload: { batchId: band.id, kind: "slaughter", product: "fattening_pigs", quantity: 8, activityDate: today } }).status).toBe("confirmed");
    expect(stock()).toBe(before + 8);

    // Clôture : effectif nul, bilan figé, vide sanitaire.
    expect(band.currentCount).toBe(0);
    expect(run(sup, { type: "batch.close", payload: { batchId: band.id, version: band.version, activityDate: today, sanitaryBreak: true } }).status).toBe("confirmed");
    expect(band.closing).toMatchObject({ terms: { merge_in: 20, sale: -12, slaughter: -8 }, sold: 12, salesTotal: 12 * 120000 });
    expect(pen("Engraissement").state).toBe("sanitary_break");
    expect(run(sup, { type: "batch.close", payload: { batchId: band.id, version: band.version, activityDate: today, sanitaryBreak: true } }).message).toBe("already_closed");

    // Remonter de la bande à la truie, et justifier chaque porcelet né.
    const back = traceBackward(db, band.id);
    expect(back.filter((n) => n.depth === 1).map((n) => n.id).sort()).toEqual([litter.id, t03.id].sort());
    expect(back.some((n) => n.id === sows().id && n.kind === "birth")).toBe(true);
    expect(accounted({ type: "batch", id: t03.id }, { type: "batch", id: litter.id })).toBe(12 + 10);
    expectLedgerConsistent();
  });

  it("registers tagged animals and records their exit", () => {
    const chr = byCode("CHR-2026-014");
    expect(run(sup, { type: "animal.register", payload: { batchId: chr.id, tag: "X-1", sex: "female" } }).message).toBe("tracking_collective");
    expect(run(sup, { type: "animal.register", payload: { batchId: sows().id, tag: " t-01 ", sex: "female" } }).message).toBe("tag_taken");
    expect(run(sup, { type: "animal.register", payload: { batchId: sows().id, tag: "  ", sex: "female" } }).message).toBe("tag_required");
    // Six truies identifiées pour un effectif de six : pas de septième boucle.
    expect(run(sup, { type: "animal.register", payload: { batchId: sows().id, tag: "T-07", sex: "female" } }).message).toBe("exceeds_headcount");

    const cause = db.lossCauses.find((c) => c.organizationId === nord)!.id;
    const t06 = tag("T-06").id;
    expect(run(sup, { type: "batch.exit", payload: { batchId: sows().id, kind: "death", quantity: 2, animalIds: [t06], causeId: cause, activityDate: today } }).message).toBe("invalid_animals");
    expect(run(sup, { type: "batch.exit", payload: { batchId: sows().id, kind: "death", quantity: 1, animalIds: [t06], activityDate: today } }).message).toBe("cause_required");
    expect(run(sup, { type: "batch.exit", payload: { batchId: sows().id, kind: "death", quantity: 1, animalIds: [t06], causeId: cause, activityDate: today } }).status).toBe("confirmed");
    expect(tag("T-06")).toMatchObject({ status: "dead", exitedAt: today });
    expect(sows().currentCount).toBe(5);
    expect(db.journal.some((j) => j.batchId === sows().id && j.type === "mortality" && j.mortality === 1 && j.activityDate === today)).toBe(true);
    expect(run(sup, { type: "batch.exit", payload: { batchId: sows().id, kind: "cull", product: "culled_sows", quantity: 1, animalIds: [tag("T-05").id], activityDate: today } }).status).toBe("confirmed");
    expect(tag("T-05").status).toBe("culled");
    expect(run(sup, { type: "batch.close", payload: { batchId: sows().id, version: sows().version, activityDate: today, sanitaryBreak: false } }).message).toBe("headcount_not_zero");
  });
});

describe("4b.7 · clôture", () => {
  it("closes a batch only at zero and postpones its pending health acts", () => {
    const b: Batch = byCode("CHR-2026-015");
    const customerId = db.customers.find((c) => c.organizationId === nord)!.id;
    run(owner, { type: "sale.create", payload: { customerId, source: "batch", product: "broilers", batchId: b.id, quantity: b.currentCount, unitPrice: 3000, activityDate: today } });
    expect(b.currentCount).toBe(0);
    expect(run(sup2, { type: "batch.close", payload: { batchId: b.id, version: b.version, activityDate: today, sanitaryBreak: true } }).status).toBe("confirmed");
    expect(db.healthDues.filter((d) => d.batchId === b.id && d.status === "expected")).toHaveLength(0);
    expect(pen("Enclos Soa 1").state).toBe("sanitary_break");
    expect(b.closing!.feedKg).toBeGreaterThan(0);
  });
});
