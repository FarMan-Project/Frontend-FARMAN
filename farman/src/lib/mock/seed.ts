import { OUTPUT_PRODUCTS, type Batch, type DB, type HeadcountKind, type HealthDue, type Item, type JournalEntry, type Organization, type PenState, type PenType } from "@/lib/domain/types";
import { profileById, profileByKey, type BreedingProfile, type ProfileKey } from "@/lib/domain/profiles";
import { TRANSITIONS } from "@/lib/domain/organizationLifecycle";
import { CITIES } from "@/lib/geo/localities";
import { batchCode, categoryForAge } from "@/lib/domain/rules";
import { addDays, todayISO } from "@/lib/format";
import { applyMovement, createHeadquarters, createProfiles, defaultSettings, defaultUnits, headquartersOf } from "./server";
import { rng, uid } from "./util";

export const DEMO_PASSWORD = "farman2026";

/** Version du schéma des données simulées. La changer régénère les données locales (cf. db.ts). */
export const SCHEMA_VERSION = 8;

export const DEMO_ACCOUNTS = {
  admin: "admin@farman.cm",
  businessOwner: "proprietaire@farman.cm",
  agencyManager: "superviseur@farman.cm",
  agencyManager2: "superviseur2@farman.cm",
  suspended: "est@farman.cm",
  pending: "ouest@farman.cm",
  rejected: "sanaga@farman.cm",
} as const;

const iso = (date: string, h = 7, m = 30) => {
  const d = new Date(`${date}T00:00:00`);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

function emptyDb(): DB {
  return {
    version: SCHEMA_VERSION,
    seededAt: new Date().toISOString(),
    organizations: [],
    agencies: [],
    organizationStatusChanges: [],
    users: [],
    memberships: [],
    invitations: [],
    spaces: [],
    responsibilities: [],
    staff: [],
    staffRequests: [],
    profiles: [],
    profileHistory: [],
    categories: [],
    breeds: [],
    units: [],
    lossCauses: [],
    items: [],
    suppliers: [],
    balances: [],
    stockLots: [],
    movements: [],
    receipts: [],
    chickReceipts: [],
    batches: [],
    batchEvents: [],
    allocations: [],
    headcount: [],
    lotLinks: [],
    animals: [],
    journal: [],
    healthDues: [],
    healthActs: [],
    losses: [],
    outputStock: [],
    customers: [],
    sales: [],
    alerts: [],
    notifications: [],
    anomalies: [],
    audit: [],
    contactRequests: [],
    serverOps: [],
    sequences: {},
  };
}

/** Les quatre productions avicoles de la démo, chacune servie par un profil d'élevage. */
type Production = "layer_eggs" | "broiler" | "layer_chicks" | "broiler_chicks";
const PROFILE_OF: Record<Production, ProfileKey> = {
  layer_eggs: "poultry_layer",
  broiler: "poultry_broiler",
  layer_chicks: "poultry_layer_breeder",
  broiler_chicks: "poultry_broiler_breeder",
};
const profileFor = (db: DB, organizationId: string, production: Production) => profileByKey(db, organizationId, PROFILE_OF[production])!;
const keyOf = (db: DB, b: Batch) => profileById(db, b.profileId)?.key;

/** Registre d'effectif (4b.8) : chaque variation est un mouvement, l'effectif courant en est la somme. */
function ledger(db: DB, b: Batch, kind: HeadcountKind, quantity: number, activityDate: string, by: string, extra: { sourceId?: string; note?: string; animalIds?: string[] } = {}) {
  db.headcount.push({ id: uid("hdc"), organizationId: b.organizationId, batchId: b.id, kind, quantity, activityDate, ...extra, at: iso(activityDate, 9), by });
  b.currentCount = db.headcount.filter((m) => m.batchId === b.id).reduce((s, m) => s + m.quantity, 0);
}

/** Entrée d'un lot acheté, puis les pertes antérieures au suivi dans FarMan, regroupées en un ajustement. */
function openingLedger(db: DB, b: Batch, current: number, by: string) {
  ledger(db, b, "entry", b.initialCount, b.installedAt, by);
  if (current !== b.initialCount) ledger(db, b, "adjustment", current - b.initialCount, b.installedAt, by, { note: "Pertes antérieures au suivi dans FarMan." });
}

function addReferenceData(db: DB, organizationId: string) {
  const cat = (name: string, production: Production, min: number, max: number, minW?: number, maxW?: number) =>
    db.categories.push({ id: uid("cat"), organizationId, name, profileId: profileFor(db, organizationId, production).id, minAgeDays: min, maxAgeDays: max, minWeightG: minW, maxWeightG: maxW, version: 1, archived: false });
  cat("Poussin", "layer_eggs", 0, 35, 40, 350);
  cat("Poulette", "layer_eggs", 36, 125, 350, 1500);
  cat("Pondeuse", "layer_eggs", 126, 560, 1500, 2100);
  cat("Réformée", "layer_eggs", 561, 9999);
  cat("Démarrage", "broiler", 0, 14, 40, 480);
  cat("Croissance", "broiler", 15, 28, 400, 1500);
  cat("Finition", "broiler", 29, 70, 1300, 3200);
  cat("Poussin reproducteur", "layer_chicks", 0, 140, 40, 1500);
  cat("Reproductrice", "layer_chicks", 141, 9999, 1500, 2300);
  cat("Poussin chair repro", "broiler_chicks", 0, 140);
  cat("Reproducteur chair", "broiler_chicks", 141, 9999);

  const breed = (name: string, production: Production) => {
    const id = uid("brd");
    db.breeds.push({ id, organizationId, name, profileId: profileFor(db, organizationId, production).id, archived: false });
    return id;
  };
  const breeds = {
    isa: breed("ISA Brown", "layer_eggs"),
    lohmann: breed("Lohmann Brown", "layer_eggs"),
    cobb: breed("Cobb 500", "broiler"),
    ross: breed("Ross 308", "broiler"),
    isaRepro: breed("ISA Brown parentale", "layer_chicks"),
  };
  db.units.push(...defaultUnits(organizationId));
  const cause = (label: string, appliesTo: DB["lossCauses"][number]["appliesTo"]) => {
    const id = uid("cau");
    db.lossCauses.push({ id, organizationId, label, appliesTo, archived: false });
    return id;
  };
  const causes = {
    disease: cause("Maladie suspectée", ["birds"]),
    heat: cause("Coup de chaleur", ["birds"]),
    crush: cause("Étouffement / écrasement", ["birds"]),
    predator: cause("Prédateur", ["birds"]),
    unknown: cause("Cause inconnue", ["birds"]),
    handling: cause("Manipulation", ["eggs_broken"]),
    transport: cause("Transport", ["eggs_broken"]),
    humidity: cause("Humidité", ["spoiled_input"]),
    expiry: cause("Péremption", ["spoiled_input"]),
    theft: cause("Vol constaté", ["theft"]),
  };
  return { breeds, causes };
}

function feedNeedKg(b: Batch, age: number, broiler: boolean): number {
  if (broiler) return (Math.min(190, 20 + age * 4.2) / 1000) * b.currentCount;
  if (age < 36) return ((10 + age * 1.2) / 1000) * b.currentCount;
  if (age < 126) return ((60 + (age - 36) * 0.6) / 1000) * b.currentCount;
  return 0.115 * b.currentCount;
}

function weightG(age: number, r: () => number, broiler: boolean): number {
  const base = broiler ? 42 + 3.0 * Math.pow(age, 1.82) : Math.min(1950, 40 + age * 12.5);
  return base * (0.97 + r() * 0.06);
}

function layingRate(ageDays: number): number {
  const w = ageDays / 7;
  if (w < 18.5) return 0;
  if (w < 25) return Math.min(0.9, (w - 18.5) * 0.15);
  return Math.max(0.6, 0.93 - (w - 25) * 0.004);
}

interface OrganizationBuild {
  organizationId: string;
  agencyId: string;
  ownerId: string;
  items: Record<string, Item>;
  supplierIds: string[];
  customerIds: string[];
  causes: ReturnType<typeof addReferenceData>["causes"];
}

function simulate(
  db: DB,
  fb: OrganizationBuild,
  batches: { batch: Batch; lastDayOffset: number; author: string; spike?: number }[],
  today: string,
  days: number,
  seed: number,
) {
  const r = rng(seed);
  const { organizationId, agencyId, items } = fb;
  const priceOf: Record<string, [number, number]> = {
    ponte: [305, 340],
    poulette: [325, 350],
    demarrage: [420, 455],
    croissance: [380, 405],
    finition: [360, 385],
  };
  const stopFinitionFrom = addDays(today, -6);

  for (let d = days; d >= 0; d--) {
    const date = addDays(today, -d);
    // Daily journal per batch
    for (const spec of batches) {
      const b = spec.batch;
      if (date < b.installedAt || d < spec.lastDayOffset) continue;
      const age = Math.round((Date.parse(date) - Date.parse(b.hatchDate)) / 86400000);
      const at = iso(date, 7 + Math.floor(r() * 3), Math.floor(r() * 59));
      const base = { organizationId, batchId: b.id, penId: b.penId, activityDate: date, recordedAt: at, author: spec.author };
      // Feed
      const broiler = keyOf(db, b) === "poultry_broiler";
      const key =
        broiler ? (age < 14 ? "demarrage" : age < 28 ? "croissance" : "finition") : age < 126 ? "poulette" : "ponte";
      const item = items[key];
      const kg = Math.round(feedNeedKg(b, age, broiler) * (0.96 + r() * 0.08));
      const bal = db.balances.find((x) => x.itemId === item.id && x.agencyId === agencyId);
      if ((bal?.quantity ?? 0) < kg * 4 && !(key === "finition" && date >= stopFinitionFrom)) {
        const [lo, hi] = priceOf[key];
        const q = Math.max(500, Math.round((kg * 12) / 50) * 50);
        const cost = Math.round(lo + r() * (hi - lo));
        const rid = uid("rcp");
        db.receipts.push({ id: rid, organizationId, agencyId, itemId: item.id, quantity: q, unitCost: cost, supplierId: fb.supplierIds[0], donation: false, activityDate: date, createdAt: iso(date, 6, 15), createdBy: fb.ownerId });
        applyMovement(db, { organizationId, agencyId, itemId: item.id, type: "receipt", quantity: q, unitCost: cost, sourceId: rid, activityDate: date, createdAt: iso(date, 6, 15), createdBy: fb.ownerId });
      }
      const jid = uid("jr");
      const mv = applyMovement(db, { organizationId, agencyId, itemId: item.id, type: "consumption", quantity: -kg, batchId: b.id, penId: b.penId, sourceId: jid, activityDate: date, createdAt: at, createdBy: spec.author });
      db.journal.push({ ...base, id: jid, operationId: uid(), type: "feed", feedItemId: item.id, feedKg: kg, valuedCost: kg * mv.unitCost } as JournalEntry);
      // Water
      db.journal.push({ ...base, id: uid("jr"), operationId: uid(), type: "water", waterL: d % 8 === 3 ? "unavailable" : Math.round(kg * 2.1) } as JournalEntry);
      // Eggs
      const rate = keyOf(db, b) === "poultry_layer" ? layingRate(age) : 0;
      if (rate > 0) {
        const total = Math.round(b.currentCount * Math.max(0, rate + (r() - 0.5) * 0.03));
        const broken = Math.round(total * (0.006 + r() * 0.006));
        const down = Math.round(total * (0.02 + r() * 0.02));
        const std = total - broken - down;
        db.journal.push({ ...base, id: uid("jr"), operationId: uid(), type: "eggs", eggsTotal: total, eggsStandard: std, eggsBroken: broken, eggsDowngraded: down } as JournalEntry);
        const row = db.outputStock.find((o) => o.product === "eggs_standard" && o.organizationId === organizationId && o.agencyId === agencyId)!;
        row.available += std;
        db.outputStock.find((o) => o.product === "eggs_downgraded" && o.organizationId === organizationId && o.agencyId === agencyId)!.available += down;
      }
      // Mortality
      const p = broiler ? 0.0011 : age < 36 ? 0.0014 : 0.0003;
      let dead = Math.round(b.currentCount * p * (r() * 2));
      if (spec.spike && d === 1) dead = spec.spike;
      if (dead > 0) {
        const causes = [fb.causes.unknown, fb.causes.disease, fb.causes.crush, fb.causes.heat];
        const mid = uid("jr");
        ledger(db, b, "death", -dead, date, spec.author, { sourceId: mid });
        db.journal.push({ ...base, id: mid, operationId: uid(), type: "mortality", mortality: dead, mortalityCauseId: spec.spike && d === 1 ? fb.causes.heat : causes[Math.floor(r() * causes.length)] } as JournalEntry);
      }
      // Weekly weighing
      if (age % 7 === 0 && age > 0) {
        const n = 30;
        db.journal.push({ ...base, id: uid("jr"), operationId: uid(), type: "weighing", sampleSize: n, sampleWeightKg: Math.round(((weightG(age, r, broiler) * n) / 1000) * 100) / 100, method: "Balance électronique, échantillon aléatoire" } as JournalEntry);
      }
      if (r() < 0.08) {
        const notes = ["Abreuvoirs nettoyés, litière retournée.", "Légère baisse d’appétit en fin de journée.", "Ventilation ouverte à 13 h, forte chaleur.", "Comportement normal, plumage propre."];
        db.journal.push({ ...base, id: uid("jr"), operationId: uid(), type: "observation", note: notes[Math.floor(r() * notes.length)] } as JournalEntry);
      }
    }
    // Egg sales every 2 days
    if (d % 2 === 0 && d > 0 && fb.customerIds.length) {
      const row = db.outputStock.find((o) => o.product === "eggs_standard" && o.organizationId === organizationId && o.agencyId === agencyId)!;
      const trays = Math.floor((row.available * 0.8) / 30);
      if (trays > 0) {
        const q = trays * 30;
        row.available -= q;
        const price = 75 + Math.round(r() * 8);
        db.sales.push({ id: uid("sal"), organizationId, agencyId, operationId: uid(), customerId: fb.customerIds[Math.floor(r() * fb.customerIds.length)], source: "output_stock", product: "eggs_standard", quantity: q, unitPrice: price, total: q * price, activityDate: date, createdAt: iso(date, 15, 10), createdBy: fb.ownerId });
      }
    }
    if (d % 7 === 4 && fb.customerIds.length) {
      const row = db.outputStock.find((o) => o.product === "eggs_downgraded" && o.organizationId === organizationId && o.agencyId === agencyId)!;
      if (row.available > 60) {
        const q = Math.floor(row.available / 30) * 30;
        row.available -= q;
        db.sales.push({ id: uid("sal"), organizationId, agencyId, operationId: uid(), customerId: fb.customerIds[fb.customerIds.length - 1], source: "output_stock", product: "eggs_downgraded", quantity: q, unitPrice: 50, total: q * 50, activityDate: date, createdAt: iso(date, 16, 0), createdBy: fb.ownerId });
      }
    }
  }
}

const LAYER_PLAN: [number, string, string][] = [
  [7, "Newcastle + Bronchite (HB1)", "nd"],
  [14, "Gumboro", "gumboro"],
  [21, "Rappel Newcastle (La Sota)", "nd"],
  [28, "Rappel Gumboro", "gumboro"],
  [56, "Variole aviaire", "pox"],
  [112, "Newcastle + EDS avant ponte", "nd"],
];
const BROILER_PLAN: [number, string, string][] = [
  [7, "Newcastle + Bronchite (HB1)", "nd"],
  [14, "Gumboro", "gumboro"],
  [21, "Rappel Newcastle (La Sota)", "nd"],
  [28, "Rappel Gumboro", "gumboro"],
];

function addHealthPlan(db: DB, fb: OrganizationBuild, b: Batch, today: string, author: string, skipLate: number[] = []) {
  const plan = keyOf(db, b) === "poultry_broiler" ? BROILER_PLAN : LAYER_PLAN;
  for (const [day, label, prod] of plan) {
    const dueDate = addDays(b.hatchDate, day);
    if (dueDate > addDays(today, 10)) continue;
    const item = fb.items[prod];
    const due: HealthDue = { id: uid("due"), organizationId: fb.organizationId, batchId: b.id, label, ageDay: day, dueDate, productItemId: item.id, status: "expected" };
    if (dueDate < today && !skipLate.includes(day)) {
      const actId = uid("act");
      const lot = db.stockLots.find((l) => l.itemId === item.id);
      applyMovement(db, { organizationId: fb.organizationId, agencyId: fb.agencyId, itemId: item.id, type: "consumption", quantity: -b.currentCount, batchId: b.id, penId: b.penId, sourceId: actId, activityDate: dueDate, createdAt: iso(dueDate, 8, 0), createdBy: author });
      if (lot) lot.remaining -= b.currentCount;
      db.healthActs.push({ id: actId, organizationId: fb.organizationId, operationId: uid(), batchId: b.id, dueId: due.id, itemId: item.id, stockLotId: lot?.id, dose: b.currentCount, activityDate: dueDate, note: "Eau de boisson, administration le matin.", author, recordedAt: iso(dueDate, 8, 20) });
      due.status = "done";
      due.actId = actId;
    }
    db.healthDues.push(due);
  }
}

interface PigDemo {
  organizationId: string;
  agencyId: string;
  owner: string;
  author: string;
  pig: BreedingProfile;
  breedId: string;
  penId: string;
  today: string;
  year: number;
  item: (organizationId: string, name: string, category: Item["category"], unit: string, alertThreshold: number) => Item;
  crushCause: string;
  supplierId: string;
}

/**
 * Démo porc de la Ferme Nord : une bande de six truies identifiées (suivi mixte) et la portée de T-03,
 * née il y a vingt jours en maternité. De là, la démo suit la portée : sevrage, engraissement, vente.
 */
function addPigDemo(db: DB, o: PigDemo) {
  const { organizationId, agencyId, author, pig, today } = o;
  const r = rng(20261219);
  const receipt = (it: Item, quantity: number, unitCost: number, daysAgo: number, lot?: string) => {
    const date = addDays(today, -daysAgo);
    const rid = uid("rcp");
    db.receipts.push({ id: rid, organizationId, agencyId, itemId: it.id, quantity, unitCost, supplierId: o.supplierId, donation: false, manufacturerLot: lot, activityDate: date, createdAt: iso(date, 10), createdBy: o.owner });
    applyMovement(db, { organizationId, agencyId, itemId: it.id, type: "receipt", quantity, unitCost, sourceId: rid, activityDate: date, createdAt: iso(date, 10), createdBy: o.owner });
    if (lot) db.stockLots.push({ id: uid("slt"), organizationId, agencyId, itemId: it.id, receiptId: rid, manufacturerLot: lot, expiry: addDays(today, 200), remaining: quantity });
  };
  const sowFeed = o.item(organizationId, "Aliment truie", "feed", "kg", 300);
  const pigletFeed = o.item(organizationId, "Aliment porcelet", "feed", "kg", 100);
  const iron = o.item(organizationId, "Fer injectable", "veterinary", "dose", 20);
  const myco = o.item(organizationId, "Vaccin mycoplasme", "veterinary", "dose", 20);
  const dewormer = o.item(organizationId, "Vermifuge", "veterinary", "dose", 20);
  receipt(sowFeed, 2000, 310, 25);
  receipt(pigletFeed, 400, 520, 25);
  receipt(iron, 200, 150, 30, "FE-26-0219");
  receipt(myco, 150, 900, 30, "MYC-26-0841");
  receipt(dewormer, 200, 250, 30, "VRM-26-1102");

  const cats = db.categories.filter((c) => c.organizationId === organizationId);
  const base = { organizationId, agencyId, profileId: pig.id, profileVersion: pig.version, breedId: o.breedId, hatchEstimated: false, penId: o.penId, version: 1 } as const;
  const sows: Batch = {
    ...base,
    id: uid("bat"),
    code: batchCode(pig.codePrefix, o.year, 1),
    name: "Truies · bande mères",
    hatchDate: addDays(today, -700),
    origin: "purchase",
    initialCount: 6,
    currentCount: 0,
    categoryId: categoryForAge(cats, pig.id, 700)?.id ?? "",
    state: "installed",
    purchaseCost: 6 * 250000,
    installedAt: addDays(today, -200),
  };
  db.batches.push(sows);
  openingLedger(db, sows, 6, author);
  db.batchEvents.push({ id: uid("bev"), organizationId, batchId: sows.id, type: "installed", detail: "Maternité", at: iso(sows.installedAt, 9), by: author });
  const animals = ["T-01", "T-02", "T-03", "T-04", "T-05", "T-06"].map((tag) => {
    const id = uid("ani");
    db.animals.push({ id, organizationId, batchId: sows.id, tag, sex: "female", birthDate: sows.hatchDate, status: "present", enteredAt: sows.installedAt });
    return id;
  });

  // Mise bas de T-03 : 12 nés vivants, un porcelet écrasé le lendemain.
  const born = addDays(today, -20);
  const litter: Batch = {
    ...base,
    id: uid("bat"),
    code: batchCode(pig.codePrefix, o.year, 2),
    name: "Portée T-03",
    hatchDate: born,
    origin: "birth",
    motherAnimalId: animals[2],
    initialCount: 12,
    currentCount: 0,
    categoryId: categoryForAge(cats, pig.id, 20)?.id ?? "",
    state: "installed",
    purchaseCost: 0,
    installedAt: born,
  };
  db.batches.push(litter);
  const link = uid("lnk");
  db.lotLinks.push({ id: link, organizationId, inputType: "batch", inputId: sows.id, outputBatchId: litter.id, quantity: 12, kind: "birth", activityDate: born, at: iso(born, 6), by: author });
  ledger(db, litter, "birth", 12, born, author, { sourceId: link });
  db.batchEvents.push({ id: uid("bev"), organizationId, batchId: litter.id, type: "birth", detail: "T-03 · 12 nés vivants, 1 mort-né", at: iso(born, 6), by: author });
  // Journal des vingt derniers jours : aliment et eau des truies, aliment et pesées de la portée.
  for (let d = 20; d >= 0; d--) {
    const date = addDays(today, -d);
    const at = iso(date, 7 + Math.floor(r() * 3), Math.floor(r() * 59));
    const entry = (b: Batch, payload: Partial<JournalEntry>) =>
      db.journal.push({ organizationId, batchId: b.id, penId: b.penId, activityDate: date, recordedAt: at, author, id: uid("jr"), operationId: uid(), ...payload } as JournalEntry);
    const feed = (b: Batch, it: Item, kg: number) => {
      if (kg <= 0) return;
      const jid = uid("jr");
      const mv = applyMovement(db, { organizationId, agencyId, itemId: it.id, type: "consumption", quantity: -kg, batchId: b.id, penId: b.penId, sourceId: jid, activityDate: date, createdAt: at, createdBy: author });
      db.journal.push({ organizationId, batchId: b.id, penId: b.penId, activityDate: date, recordedAt: at, author, id: jid, operationId: uid(), type: "feed", feedItemId: it.id, feedKg: kg, valuedCost: kg * mv.unitCost } as JournalEntry);
    };
    const sowKg = Math.round(sows.currentCount * 4.2 * (0.95 + r() * 0.1));
    feed(sows, sowFeed, sowKg);
    entry(sows, { type: "water", waterL: Math.round(sowKg * 3.5) });
    const age = 20 - d;
    if (age >= 7) feed(litter, pigletFeed, Math.round(litter.currentCount * 0.03 * (age - 6) * 10) / 10);
    if (age === 1) {
      const jid = uid("jr");
      ledger(db, litter, "death", -1, date, author, { sourceId: jid });
      db.journal.push({ organizationId, batchId: litter.id, penId: litter.penId, activityDate: date, recordedAt: at, author, id: jid, operationId: uid(), type: "mortality", mortality: 1, mortalityCauseId: o.crushCause } as JournalEntry);
    }
    if (age > 0 && age % 7 === 0) {
      const n = litter.currentCount;
      entry(litter, { type: "weighing", sampleSize: n, sampleWeightKg: Math.round(n * (1.4 + age * 0.23) * (0.97 + r() * 0.06) * 10) / 10, method: "Pesée individuelle au peson" });
    }
    if (d === 18) entry(sows, { type: "observation", note: "T-03 a repris l’alimentation normalement après la mise bas." });
  }
  // Protocole sanitaire de la portée : fer injecté au 3e jour, mycoplasme dû demain.
  for (const step of pig.healthPlan) {
    const dueDate = addDays(born, step.day);
    const item = db.items.find((i) => i.organizationId === organizationId && i.name === step.product)!;
    const due: HealthDue = { id: uid("due"), organizationId, batchId: litter.id, label: step.label.fr, ageDay: step.day, dueDate, productItemId: item.id, status: "expected" };
    if (dueDate < today) {
      const actId = uid("act");
      const lot = db.stockLots.find((l) => l.itemId === item.id);
      applyMovement(db, { organizationId, agencyId, itemId: item.id, type: "consumption", quantity: -litter.currentCount, batchId: litter.id, penId: litter.penId, sourceId: actId, activityDate: dueDate, createdAt: iso(dueDate, 8, 0), createdBy: author });
      if (lot) lot.remaining -= litter.currentCount;
      db.healthActs.push({ id: actId, organizationId, operationId: uid(), batchId: litter.id, dueId: due.id, itemId: item.id, stockLotId: lot?.id, dose: litter.currentCount, activityDate: dueDate, note: "Injection intramusculaire, 1 ml par porcelet.", author, recordedAt: iso(dueDate, 8, 20) });
      due.status = "done";
      due.actId = actId;
    }
    db.healthDues.push(due);
  }

  db.sequences[`${organizationId}:${pig.codePrefix}:${o.year}`] = 2;
}

export function buildSeed(today = todayISO()): DB {
  const db = emptyDb();
  const year = Number(today.slice(0, 4));
  const created = (daysAgo: number) => iso(addDays(today, -daysAgo), 9, 0);

  // ── Users ──────────────────────────────────────────────
  const user = (name: string, email: string, phone: string, platformRole: "superadmin" | "user" = "user") => {
    const id = uid("usr");
    db.users.push({ id, name, email, phone, password: DEMO_PASSWORD, platformRole, language: "fr", createdAt: created(200) });
    return id;
  };
  const admin = user("Serge Kamga", DEMO_ACCOUNTS.admin, "+237 677 10 20 30", "superadmin");
  const owner = user("Aïcha Mbarga", DEMO_ACCOUNTS.businessOwner, "+237 699 12 34 56");
  const sup1 = user("Jean-Pierre Atangana", DEMO_ACCOUNTS.agencyManager, "+237 655 44 21 08");
  const sup2 = user("Fatima Bello", DEMO_ACCOUNTS.agencyManager2, "+237 690 87 65 43");
  const est = user("Marc Essomba", DEMO_ACCOUNTS.suspended, "+237 670 00 11 22");
  const ouest = user("Clarisse Ngo Bassa", DEMO_ACCOUNTS.pending, "+237 675 30 40 50");
  const sanaga = user("Joseph Mvondo", DEMO_ACCOUNTS.rejected, "+237 694 22 33 44");

  // ── Organizations ──────────────────────────────────────────────
  // Chaque organisation suit le cycle de la phase 2 : demande (submit), puis décisions de la plateforme.
  type Step = [action: "approve" | "reject" | "suspend" | "reopen" | "close", daysAgo: number, reason: string];
  const organization = (
    code: string,
    name: string,
    longName: string,
    city: string,
    activityTypeCode: string,
    ownerContact: string,
    businessActorId: string,
    daysAgo: number,
    steps: Step[] = [["approve", daysAgo - 1, ""]],
  ) => {
    const id = uid("org");
    const cityId = CITIES.find((c) => c.name === city)?.id;
    const org: Organization = { id, code, name, longName, service: "FARMAN", businessActorId, activityTypeCode, country: "Cameroun", city, cityId, currency: "XAF", language: "fr", status: "pending", ownerContact, createdAt: created(daysAgo), settings: defaultSettings() };
    db.organizations.push(org);
    createProfiles(db, org, org.createdAt);
    db.organizationStatusChanges.push({ id: uid("osc"), organizationId: id, action: "submit", from: null, to: "pending", reason: "", at: created(daysAgo), by: businessActorId });
    for (const [action, ago, reason] of steps) {
      const to = TRANSITIONS[action].to;
      db.organizationStatusChanges.push({ id: uid("osc"), organizationId: id, action, from: org.status, to, reason, at: created(ago), by: admin });
      org.status = to;
    }
    const agencyId = createHeadquarters(db, org, created(daysAgo)).id;
    for (const product of OUTPUT_PRODUCTS) db.outputStock.push({ organizationId: id, agencyId, product, available: 0, blocked: 0 });
    return id;
  };
  const nord = organization("FM-001", "Ferme Nord", "GIC Avicole de la Lékié", "Obala", "MIXED", DEMO_ACCOUNTS.businessOwner, owner, 190);
  const sud = organization("FM-002", "Ferme Sud", "GIC Avicole de la Lékié", "Mbalmayo", "POULTRY_BROILER", DEMO_ACCOUNTS.businessOwner, owner, 120);
  const fEst = organization("FM-003", "Ferme de l’Est", "Élevages Essomba", "Bertoua", "POULTRY_LAYER", DEMO_ACCOUNTS.suspended, est, 150, [
    ["approve", 149, ""],
    ["suspend", 12, "Retard de régularisation administrative du contrat pilote."],
  ]);
  const fOuest = organization("FM-004", "Ferme des Hauts-Plateaux", "Coopérative Mifi", "Bafoussam", "POULTRY_LAYER", DEMO_ACCOUNTS.pending, ouest, 4, []);
  organization("FM-005", "Ferme du Littoral", "Avi-Littoral SARL", "Edéa", "POULTRY_BROILER", "contact@avilittoral.cm", uid("act"), 60);
  const fSanaga = organization("FM-006", "Porcherie de la Sanaga", "Mvondo & Fils", "Douala", "PIG", DEMO_ACCOUNTS.rejected, sanaga, 9, [
    ["reject", 7, "La raison sociale ne correspond pas au registre de commerce joint. Corrigez-la puis soumettez à nouveau."],
  ]);
  organization("FM-007", "Élevage de Bonabéri", "Bonabéri Agro", "Douala", "MIXED", "bonaberi@farman.cm", uid("act"), 170, [
    ["approve", 168, ""],
    ["suspend", 40, "Activité interrompue depuis trois mois."],
    ["close", 20, "Fermeture demandée par le business owner."],
  ]);
  db.sequences.organization = 7;
  const hq = (organizationId: string) => headquartersOf(db, organizationId)!.id;
  const nordHq = hq(nord);
  // Phase 3 : la Ferme Nord a trois agences. Le siège porte l'historique ; le site de Soa vient d'ouvrir ;
  // le dépôt de Yaoundé stocke sans élever (D10) et attend son responsable.
  const extraAgency = (code: string, name: string, cityId: string, agencyType: "site" | "depot", daysAgo: number) => {
    const city = CITIES.find((c) => c.id === cityId)!;
    const id = uid("agc");
    db.agencies.push({ id, organizationId: nord, code, name, country: "Cameroun", city: city.name, cityId, latitude: city.lat, longitude: city.lng, phone: "+237 699 12 34 56", isHeadquarter: false, isPublic: agencyType === "site", agencyType, status: "active", createdAt: created(daysAgo) });
    for (const product of OUTPUT_PRODUCTS) db.outputStock.push({ organizationId: nord, agencyId: id, product, available: 0, blocked: 0 });
    return id;
  };
  const nordSoa = extraAgency("FM-001-SOA", "Site de Soa", "soa", "site", 95);
  const nordDepot = extraAgency("FM-001-DEP", "Dépôt de Yaoundé", "yaounde", "depot", 30);

  const since = addDays(today, -180);
  db.memberships.push(
    { id: uid("mbr"), userId: owner, organizationId: nord, role: "business_owner", active: true, since },
    { id: uid("mbr"), userId: owner, organizationId: sud, role: "business_owner", active: true, since: addDays(today, -120) },
    { id: uid("mbr"), userId: sup1, organizationId: nord, role: "agency_manager", active: true, since },
    { id: uid("mbr"), userId: sup2, organizationId: nord, role: "agency_manager", active: true, since: addDays(today, -90) },
    { id: uid("mbr"), userId: est, organizationId: fEst, role: "business_owner", active: true, since: addDays(today, -150) },
    { id: uid("mbr"), userId: ouest, organizationId: fOuest, role: "business_owner", active: true, since: addDays(today, -4) },
    { id: uid("mbr"), userId: sanaga, organizationId: fSanaga, role: "business_owner", active: true, since: addDays(today, -9) },
  );
  db.invitations.push(
    { token: "demo-superviseur", organizationId: nord, role: "agency_manager", agencyIds: [nordDepot], contact: "nouveau.superviseur@farman.cm", state: "pending", createdAt: created(1), invitedBy: owner },
    { token: "demo-expiree", organizationId: nord, role: "agency_manager", agencyIds: [], contact: "ancien@farman.cm", state: "expired", createdAt: created(40), invitedBy: owner },
    { token: "demo-utilisee", organizationId: nord, role: "agency_manager", agencyIds: [nordSoa], contact: DEMO_ACCOUNTS.agencyManager2, state: "used", createdAt: created(90), invitedBy: owner },
  );

  // ── Ferme Nord organisation ───────────────────────────
  // Ferme Nord (activité mixte) élève volailles et porcs : les cinq profils sont activés.
  const ref = addReferenceData(db, nord);
  let spaceSeq = 0;
  const code = (agencyId: string) => `${db.agencies.find((a) => a.id === agencyId)!.code}-E${String(++spaceSeq).padStart(3, "0")}`;
  const group = (agencyId: string, spaceType: "building" | "line", name: string, description: string, production?: Production, parentSpaceId?: string) => {
    const id = uid("spc");
    const levelNumber = parentSpaceId ? db.spaces.find((x) => x.id === parentSpaceId)!.levelNumber + 1 : 0;
    db.spaces.push({ id, organizationId: nord, agencyId, parentSpaceId, code: code(agencyId), name, description, levelNumber, active: true, spaceType, profileId: production && profileFor(db, nord, production).id, capacity: 0 });
    return id;
  };
  const line = (name: string, production: Production, description: string) => group(nordHq, "line", name, description, production);
  const pen = (lineId: string, name: string, type: PenType, capacity: number, equipment: string[], state: PenState = "active") => {
    const id = uid("spc");
    const parent = db.spaces.find((x) => x.id === lineId)!;
    db.spaces.push({ id, organizationId: nord, agencyId: parent.agencyId, parentSpaceId: lineId, code: code(parent.agencyId), name, description: "", levelNumber: parent.levelNumber + 1, active: true, spaceType: "pen", type, capacity, unit: "birds", equipment, state, version: 1 });
    return id;
  };
  const L1 = line("Ligne Ponte A", "layer_eggs", "Œufs de consommation, bâtiments fermés.");
  const L2 = line("Ligne Chair", "broiler", "Poulets de chair, bandes de 6 semaines.");
  const L3 = line("Ligne Poussins pondeuses", "layer_chicks", "Reproductrices et poussinière.");
  const A1 = pen(L1, "Bâtiment A1", "closed", 1500, ["Pondoirs", "Abreuvoirs nipple", "Éclairage 16 h"]);
  const A2 = pen(L1, "Bâtiment A2", "closed", 1500, ["Pondoirs", "Abreuvoirs nipple"]);
  pen(L1, "Bâtiment A3", "closed", 1200, ["Pondoirs"], "sanitary_break");
  const C1 = pen(L2, "Enclos C1", "open", 800, ["Mangeoires trémies", "Abreuvoirs cloches"]);
  const C2 = pen(L2, "Bâtiment C2", "closed", 1000, ["Mangeoires trémies", "Ventilateurs"]);
  const C3 = pen(L2, "Bâtiment C3", "closed", 1200, ["Mangeoires trémies", "Ventilateurs", "Brumisation"]);
  const P1 = pen(L3, "Bâtiment P1", "closed", 900, ["Nids", "Abreuvoirs nipple"]);
  const P2 = pen(L3, "Poussinière P2", "brooder", 2000, ["Radiants à gaz", "Gardes circulaires"]);
  // Site de Soa : un hangar, une ligne, deux enclos encore vides (trois niveaux dans l'arbre).
  const hangar = group(nordSoa, "building", "Hangar 1", "Hangar neuf, livré il y a trois mois.");
  const LSoa = group(nordSoa, "line", "Ligne Chair Soa", "Première bande installée il y a dix jours.", "broiler", hangar);
  const Soa1 = pen(LSoa, "Enclos Soa 1", "closed", 700, ["Mangeoires trémies"]);
  pen(LSoa, "Enclos Soa 2", "closed", 700, ["Mangeoires trémies"]);
  void C3;
  const from = addDays(today, -90);
  // Responsables (D11) : Jean-Pierre dirige le siège, Fatima le site de Soa ; le dépôt attend l'invité.
  db.responsibilities.push(
    { id: uid("rsp"), organizationId: nord, agencyId: nordHq, userId: sup1, responsibilityType: "AGENCY_MANAGER", primaryResponsibility: true, validFrom: from },
    { id: uid("rsp"), organizationId: nord, agencyId: nordSoa, userId: sup2, responsibilityType: "AGENCY_MANAGER", primaryResponsibility: true, validFrom: from },
    { id: uid("rsp"), organizationId: nord, agencyId: nordDepot, userId: "pending:demo-superviseur", responsibilityType: "AGENCY_MANAGER", primaryResponsibility: true, validFrom: today },
  );
  // Personnel sans compte (D5) et une demande en attente du site de Soa.
  const staff = (name: string, jobTitle: string, monthlyCost: number, agencyId?: string, startDate?: string) => {
    const id = uid("stf");
    db.staff.push({ id, organizationId: nord, name, jobTitle, monthlyCost, agencyId, startDate, active: true });
    return id;
  };
  staff("Paul Ndzana", "Ouvrier avicole", 60000, nordHq, addDays(today, -180));
  staff("Martine Eyenga", "Vaccinatrice", 75000, nordHq, addDays(today, -150));
  staff("Samuel Onana", "Gardien", 45000, nordSoa, addDays(today, -60));
  staff("Rose Abena", "Ouvrière avicole", 55000);
  staff("Didier Mballa", "Ouvrier avicole", 55000);
  db.staffRequests.push({
    id: uid("srq"),
    organizationId: nord,
    agencyId: nordSoa,
    requestedBy: sup2,
    count: 2,
    jobTitle: "Ouvrier avicole",
    startDate: addDays(today, 7),
    reason: "Mise en place de la première bande de chair au hangar 1.",
    status: "pending",
    createdAt: created(1),
    staffIds: [],
  });

  // ── Catalogue ─────────────────────────────────────────
  const supplier = (organizationId: string, name: string, contact: string, city: string) => {
    const id = uid("sup");
    db.suppliers.push({ id, organizationId, name, contact, city, archived: false });
    return id;
  };
  const sSPC = supplier(nord, "SPC Provenderie", "+237 222 23 45 67", "Yaoundé");
  const sAgro = supplier(nord, "Agrovet Cameroun", "+237 233 42 18 90", "Douala");
  const sCouvoir = supplier(nord, "Couvoir de Mvog-Betsi", "+237 222 31 07 70", "Yaoundé");
  supplier(nord, "Scierie Obala (copeaux)", "+237 676 30 30 30", "Obala");
  const item = (organizationId: string, name: string, category: Item["category"], unit: string, alertThreshold: number) => {
    const it: Item = { id: uid("itm"), organizationId, name, category, unit, alertThreshold, archived: false };
    db.items.push(it);
    db.balances.push({ organizationId, agencyId: hq(organizationId), itemId: it.id, quantity: 0, cmp: 0 });
    return it;
  };
  const items: Record<string, Item> = {
    ponte: item(nord, "Aliment ponte", "feed", "kg", 800),
    poulette: item(nord, "Aliment poussin-poulette", "feed", "kg", 300),
    demarrage: item(nord, "Aliment démarrage chair", "feed", "kg", 300),
    croissance: item(nord, "Aliment croissance chair", "feed", "kg", 300),
    finition: item(nord, "Aliment finition chair", "feed", "kg", 600),
    nd: item(nord, "Vaccin Newcastle", "veterinary", "dose", 2000),
    gumboro: item(nord, "Vaccin Gumboro", "veterinary", "dose", 2500),
    pox: item(nord, "Vaccin variole aviaire", "veterinary", "dose", 500),
    coccid: item(nord, "Anticoccidien (amprolium)", "veterinary", "L", 5),
    litter: item(nord, "Copeaux de litière", "litter", "kg", 400),
  };
  const vetReceipt = (it: Item, qty: number, cost: number, lot: string, expiry: string, daysAgo: number) => {
    const date = addDays(today, -daysAgo);
    const rid = uid("rcp");
    db.receipts.push({ id: rid, organizationId: nord, agencyId: nordHq, itemId: it.id, quantity: qty, unitCost: cost, supplierId: sAgro, donation: false, manufacturerLot: lot, expiry, activityDate: date, createdAt: iso(date, 10), createdBy: owner });
    applyMovement(db, { organizationId: nord, agencyId: nordHq, itemId: it.id, type: "receipt", quantity: qty, unitCost: cost, sourceId: rid, activityDate: date, createdAt: iso(date, 10), createdBy: owner });
    db.stockLots.push({ id: uid("slt"), organizationId: nord, agencyId: nordHq, itemId: it.id, receiptId: rid, manufacturerLot: lot, expiry, remaining: qty });
  };
  vetReceipt(items.nd, 9000, 18, "ND-HB1-26-0412", addDays(today, 140), 70);
  vetReceipt(items.gumboro, 6000, 22, "GB-IBD-26-1187", addDays(today, 95), 70);
  vetReceipt(items.pox, 2500, 35, "VAR-26-0077", addDays(today, -3), 120);
  vetReceipt(items.coccid, 20, 6500, "AMP-26-3301", addDays(today, 300), 40);
  const litter = uid("rcp");
  db.receipts.push({ id: litter, organizationId: nord, agencyId: nordHq, itemId: items.litter.id, quantity: 2000, unitCost: 45, supplierId: supplier(nord, "Coopérative bois Lékié", "+237 677 77 77 77", "Obala"), donation: false, activityDate: addDays(today, -30), createdAt: iso(addDays(today, -30)), createdBy: owner });
  applyMovement(db, { organizationId: nord, agencyId: nordHq, itemId: items.litter.id, type: "receipt", quantity: 2000, unitCost: 45, sourceId: litter, activityDate: addDays(today, -30), createdAt: iso(addDays(today, -30)), createdBy: owner });

  const customer = (organizationId: string, name: string, contact: string, city: string) => {
    const id = uid("cus");
    db.customers.push({ id, organizationId, name, contact, city });
    return id;
  };
  const customers = [
    customer(nord, "Marché Mokolo · Mme Ngo Bayiha", "+237 699 01 02 03", "Yaoundé"),
    customer(nord, "Hôtel La Falaise", "achats@lafalaise.cm", "Yaoundé"),
    customer(nord, "Supermarché Santa Lucia Obala", "+237 222 20 11 11", "Obala"),
    customer(nord, "Boulangerie Le Fournil", "+237 677 55 44 33", "Obala"),
  ];

  // ── Batches ───────────────────────────────────────────
  const cats = db.categories.filter((c) => c.organizationId === nord);
  const mkBatch = (seq: number, production: Production, name: string, breedId: string, hatchAgo: number, initial: number, preLossPct: number, penId: string, state: Batch["state"], cost: number | null, by = sup1): Batch => {
    const hatchDate = addDays(today, -hatchAgo);
    const profile = profileFor(db, nord, production);
    const b: Batch = {
      id: uid("bat"),
      organizationId: nord,
      agencyId: db.spaces.find((x) => x.id === penId)!.agencyId,
      code: batchCode(profile.codePrefix, year, seq),
      name,
      profileId: profile.id,
      profileVersion: profile.version,
      breedId,
      hatchDate,
      hatchEstimated: false,
      origin: "purchase",
      initialCount: initial,
      currentCount: 0,
      categoryId: categoryForAge(cats, profile.id, hatchAgo)?.id ?? "",
      penId,
      state,
      purchaseCost: cost,
      installedAt: addDays(hatchDate, 1),
      version: 1,
    };
    db.batches.push(b);
    openingLedger(db, b, Math.round(initial * (1 - preLossPct)), by);
    db.batchEvents.push({ id: uid("bev"), organizationId: nord, batchId: b.id, type: "installed", detail: db.spaces.find((p) => p.id === penId)!.name, at: iso(b.installedAt, 9), by });
    if (state === "in_production") db.batchEvents.push({ id: uid("bev"), organizationId: nord, batchId: b.id, type: "state_changed", detail: "installed→in_production", at: iso(addDays(hatchDate, 130), 9), by: owner });
    return b;
  };
  const pon4 = mkBatch(4, "layer_eggs", "Pondeuses A1 · bande de mai", ref.breeds.isa, 210, 1480, 0.035, A1, "in_production", 1480 * 650);
  const pon9 = mkBatch(9, "layer_eggs", "Pondeuses A2 · jeune bande", ref.breeds.lohmann, 133, 1450, 0.02, A2, "in_production", 1450 * 660);
  const chr12 = mkBatch(12, "broiler", "Chair C1 · bande 12", ref.breeds.cobb, 31, 790, 0.01, C1, "installed", 790 * 450);
  const chr14 = mkBatch(14, "broiler", "Chair C2 · bande 14", ref.breeds.ross, 14, 960, 0.005, C2, "installed", 960 * 460);
  const psp3 = mkBatch(3, "layer_chicks", "Reproductrices P1", ref.breeds.isaRepro, 300, 620, 0.04, P1, "in_production", 620 * 1200);
  const pon11 = mkBatch(11, "layer_eggs", "Poussins futures pondeuses", ref.breeds.isa, 21, 1820, 0.01, P2, "installed", null);
  // Première bande du site de Soa, suivie par Fatima.
  const chr15 = mkBatch(15, "broiler", "Chair Soa 1 · bande 15", ref.breeds.cobb, 10, 650, 0.008, Soa1, "installed", 650 * 470, sup2);
  // Porcherie du siège (profil porc, 4b) : maternité, post-sevrage et engraissement.
  const pig = profileByKey(db, nord, "pig_farrow_finish")!;
  for (const st of pig.stages)
    db.categories.push({ id: uid("cat"), organizationId: nord, name: st.name.fr, profileId: pig.id, minAgeDays: st.minAgeDays, maxAgeDays: st.maxAgeDays, minWeightG: st.minWeightG, maxWeightG: st.maxWeightG, version: 1, archived: false });
  const pigBreed = (name: string) => {
    const id = uid("brd");
    db.breeds.push({ id, organizationId: nord, name, profileId: pig.id, archived: false });
    return id;
  };
  const largeWhite = pigBreed("Large White");
  pigBreed("Landrace");
  const LP = group(nordHq, "line", "Porcherie", "Naissage et engraissement, conduite en bandes.");
  db.spaces.find((x) => x.id === LP)!.profileId = pig.id;
  const maternity = pen(LP, "Maternité", "closed", 60, ["Cases de mise bas", "Lampes chauffantes"]);
  pen(LP, "Post-sevrage", "closed", 120, ["Caillebotis", "Nourrisseurs"]);
  pen(LP, "Engraissement", "open", 200, ["Auges", "Abreuvoirs pipette"]);
  db.sequences[`space:${nord}`] = spaceSeq;
  db.sequences[`${nord}:PON:${year}`] = 11;
  db.sequences[`${nord}:CHR:${year}`] = 15;
  db.sequences[`${nord}:PSP:${year}`] = 3;

  const fbNord: OrganizationBuild = { organizationId: nord, agencyId: nordHq, ownerId: owner, items, supplierIds: [sSPC], customerIds: customers, causes: ref.causes };
  addHealthPlan(db, fbNord, pon4, today, sup1);
  addHealthPlan(db, fbNord, pon9, today, sup1);
  addHealthPlan(db, fbNord, chr12, today, sup1, [28]);
  addHealthPlan(db, fbNord, chr14, today, sup1);
  addHealthPlan(db, fbNord, psp3, today, sup1);
  addHealthPlan(db, fbNord, pon11, today, sup1);
  simulate(
    db,
    fbNord,
    [
      { batch: pon4, lastDayOffset: 0, author: sup1 },
      { batch: pon9, lastDayOffset: 1, author: sup1 },
      { batch: chr12, lastDayOffset: 2, author: sup1 },
      { batch: chr14, lastDayOffset: 0, author: sup1 },
      { batch: psp3, lastDayOffset: 0, author: sup1 },
      { batch: pon11, lastDayOffset: 1, author: sup1, spike: 26 },
    ],
    today,
    45,
    20260427,
  );
  // Le site de Soa a son propre stock d'aliment (réceptions simulées à son nom) et ne vend pas encore.
  const fbSoa: OrganizationBuild = { ...fbNord, agencyId: nordSoa, customerIds: [] };
  addHealthPlan(db, fbSoa, chr15, today, sup2, [7]); // rappel du 7e jour encore à faire : une alerte pour Fatima
  simulate(db, fbSoa, [{ batch: chr15, lastDayOffset: 0, author: sup2 }], today, 10, 20261209);

  addPigDemo(db, { organizationId: nord, agencyId: nordHq, owner, author: sup1, pig, breedId: largeWhite, penId: maternity, today, year, item, crushCause: ref.causes.crush, supplierId: sAgro });

  // Pending purchased chicks for SU-03, and a recent loss awaiting owner confirmation
  db.chickReceipts.push({ id: uid("chk"), organizationId: nord, agencyId: nordHq, supplierId: sCouvoir, profileId: profileFor(db, nord, "broiler").id, breedId: ref.breeds.cobb, quantity: 1000, unitCost: 480, activityDate: today, createdAt: iso(today, 6, 40) });
  const theftId = uid("los");
  db.losses.push({ id: theftId, organizationId: nord, operationId: uid(), type: "theft", quantity: 35, batchId: chr12.id, causeId: ref.causes.theft, note: "Clôture découpée côté nord, constaté à l’ouverture.", needsOwnerConfirmation: true, status: "awaiting_confirmation", valuedAmount: 35 * 450, activityDate: addDays(today, -2), author: sup1, recordedAt: iso(addDays(today, -2), 6, 50) });
  ledger(db, chr12, "theft", -35, addDays(today, -2), sup1, { sourceId: theftId, note: "Clôture découpée côté nord, constaté à l’ouverture." });
  db.audit.push({ id: uid("aud"), organizationId: nord, actor: owner, action: "seed", target: "Ferme Nord", at: created(0) });

  // ── Ferme Sud (smaller) ───────────────────────────────
  const refSud = addReferenceData(db, sud);
  const sudHq = hq(sud);
  const LS = uid("spc");
  db.spaces.push({ id: LS, organizationId: sud, agencyId: sudHq, code: "FM-002-SIEGE-E001", name: "Ligne Chair Sud", description: "Poulets de chair.", levelNumber: 0, active: true, spaceType: "line", profileId: profileFor(db, sud, "broiler").id, capacity: 0 });
  const S1 = uid("spc");
  db.spaces.push({ id: S1, organizationId: sud, agencyId: sudHq, parentSpaceId: LS, code: "FM-002-SIEGE-E002", name: "Bâtiment S1", description: "", levelNumber: 1, active: true, spaceType: "pen", type: "closed", capacity: 600, unit: "birds", equipment: ["Mangeoires trémies"], state: "active", version: 1 });
  db.spaces.push({ id: uid("spc"), organizationId: sud, agencyId: sudHq, parentSpaceId: LS, code: "FM-002-SIEGE-E003", name: "Enclos S2", description: "", levelNumber: 1, active: true, spaceType: "pen", type: "open", capacity: 400, unit: "birds", equipment: [], state: "active", version: 1 });
  const sudSupplier = supplier(sud, "Provenderie du Nyong", "+237 699 66 55 44", "Mbalmayo");
  const sudItems: Record<string, Item> = {
    demarrage: item(sud, "Aliment démarrage chair", "feed", "kg", 200),
    croissance: item(sud, "Aliment croissance chair", "feed", "kg", 200),
    finition: item(sud, "Aliment finition chair", "feed", "kg", 200),
  };
  const sudBatch: Batch = {
    id: uid("bat"),
    organizationId: sud,
    agencyId: sudHq,
    code: batchCode("CHR", year, 3),
    name: "Chair S1 · bande 3",
    profileId: profileFor(db, sud, "broiler").id,
    profileVersion: 1,
    breedId: refSud.breeds.cobb,
    hatchDate: addDays(today, -25),
    hatchEstimated: false,
    origin: "purchase",
    initialCount: 580,
    currentCount: 0,
    categoryId: categoryForAge(db.categories.filter((c) => c.organizationId === sud), profileFor(db, sud, "broiler").id, 25)?.id ?? "",
    penId: S1,
    state: "installed",
    purchaseCost: 580 * 455,
    installedAt: addDays(today, -24),
    version: 1,
  };
  db.batches.push(sudBatch);
  openingLedger(db, sudBatch, 576, owner);
  db.sequences[`${sud}:CHR:${year}`] = 3;
  db.sequences[`space:${sud}`] = 3;
  simulate(db, { organizationId: sud, agencyId: sudHq, ownerId: owner, items: sudItems, supplierIds: [sudSupplier], customerIds: [customer(sud, "Restaurant Chez Mama Rose", "+237 677 12 12 12", "Mbalmayo")], causes: refSud.causes }, [{ batch: sudBatch, lastDayOffset: 0, author: owner }], today, 24, 777);

  // ── Ferme de l’Est (suspended) minimal data ───────────
  addReferenceData(db, fEst);

  // ── Platform inbox ────────────────────────────────────
  db.contactRequests.push(
    { id: uid("ctc"), kind: "demo", name: "Hervé Fotso", contact: "+237 699 45 45 45", organization: "Ferme Fotso, Dschang", subject: "Démo", message: "Nous élevons 3 000 pondeuses et souhaitons une démonstration.", at: created(3) },
    { id: uid("ctc"), kind: "contact", name: "Dr Nadège Ondoa", contact: "n.ondoa@vet.cm", organization: "Cabinet vétérinaire", subject: "Partenariat", message: "Intéressée par le suivi des plans de prophylaxie.", at: created(6) },
  );

  // Welcome notifications
  const welcome = (userId: string, organizationId: string, title: string, titleEn: string, href: string) =>
    db.notifications.push({ id: uid("ntf"), organizationId, userId, severity: "info", title, titleEn, href, at: created(1), read: false, dedupeKey: `welcome:${userId}:${organizationId}` });
  welcome(sup1, nord, "1 000 poussins Cobb 500 reçus, à installer", "1,000 Cobb 500 chicks received, to install", "/agence/lots/installer");
  welcome(owner, nord, "Perte importante à confirmer : 35 sujets (vol)", "Significant loss to confirm: 35 birds (theft)", `/proprietaire/lots/${chr12.id}`);

  return db;
}
