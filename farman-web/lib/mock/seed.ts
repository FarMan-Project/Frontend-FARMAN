import type {
  Alert,
  Assignment,
  Batch,
  Farm,
  ISODate,
  JournalEntry,
  Membership,
  Pen,
  ProductionLine,
  User,
} from "@/lib/domain/types"

/**
 * Jeu de données de démonstration (CdC §6 : « jeu de données réaliste »).
 * Les dates sont relatives au jour courant pour que la démo reste vivante.
 * Les identifiants sont lisibles pour faciliter le débogage ; ceux créés
 * sur l'appareil sont de vrais UUID (crypto.randomUUID).
 */

function daysAgo(n: number): ISODate {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

function hoursAgo(n: number): string {
  return new Date(Date.now() - n * 3_600_000).toISOString()
}

/* ------------------------------------------------------------------ */

export const users: User[] = [
  { id: "usr-alain", firstName: "Alain", lastName: "Nkoulou", email: "proprietaire@ferme-akwa.cm", phone: "+237 690 00 00 01" },
  { id: "usr-jean", firstName: "Jean", lastName: "Kamga", email: "superviseur@ferme-akwa.cm", phone: "+237 690 00 00 02" },
  { id: "usr-mireille", firstName: "Mireille", lastName: "Ewane", email: "mireille@ferme-akwa.cm", phone: "+237 690 00 00 03" },
  { id: "usr-admin", firstName: "Équipe", lastName: "Plateforme", email: "admin@farman.cm" },
]

export const farms: Farm[] = [
  {
    id: "farm-akwa",
    code: "FRM-0007",
    name: "Ferme Akwa",
    organization: "Agri-Littoral SARL",
    country: "Cameroun",
    currency: "XAF",
    locale: "fr",
    status: "active",
    createdAt: "2026-09-14T08:00:00Z",
    ownerName: "Alain Nkoulou",
    ownerContact: "proprietaire@ferme-akwa.cm",
  },
  {
    id: "farm-mfoundi",
    code: "FRM-0009",
    name: "Ferme Mfoundi",
    organization: "Coopérative Centre",
    country: "Cameroun",
    currency: "XAF",
    locale: "fr",
    status: "active",
    createdAt: "2026-10-02T08:00:00Z",
    ownerName: "Brigitte Atangana",
    ownerContact: "+237 677 00 00 09",
  },
  {
    id: "farm-littoral",
    code: "FRM-0004",
    name: "Ferme Littoral",
    organization: "Élevage Sanaga",
    country: "Cameroun",
    currency: "XAF",
    locale: "fr",
    status: "suspended",
    createdAt: "2026-08-21T08:00:00Z",
    ownerName: "Paul Mbarga",
    suspensionReason: "Abonnement non renouvelé",
  },
  {
    id: "farm-ouest",
    code: "FRM-0011",
    name: "Ferme des Hauts-Plateaux",
    organization: "GIC Bafoussam",
    country: "Cameroun",
    currency: "XAF",
    locale: "fr",
    status: "pending_owner",
    createdAt: "2026-12-01T08:00:00Z",
  },
]

export const memberships: Membership[] = [
  { id: "mbr-1", userId: "usr-alain", farmId: "farm-akwa", role: "owner", active: true },
  { id: "mbr-2", userId: "usr-alain", farmId: "farm-mfoundi", role: "supervisor", active: true },
  { id: "mbr-3", userId: "usr-alain", farmId: "farm-littoral", role: "owner", active: true },
  { id: "mbr-4", userId: "usr-jean", farmId: "farm-akwa", role: "supervisor", active: true },
  { id: "mbr-5", userId: "usr-mireille", farmId: "farm-akwa", role: "supervisor", active: true },
]

/* ------------------------------------------------------------------ */
/* Ferme Akwa : organisation                                           */
/* ------------------------------------------------------------------ */

export const lines: ProductionLine[] = [
  { id: "line-ponte-nord", farmId: "farm-akwa", name: "Ponte – Bâtiment Nord", vocation: "layer", archived: false },
  { id: "line-chair-est", farmId: "farm-akwa", name: "Chair – Bâtiment Est", vocation: "broiler", archived: false },
  { id: "line-poussins", farmId: "farm-akwa", name: "Poussins pondeuses", vocation: "layer_chicks", archived: false },
]

export const pens: Pen[] = [
  { id: "pen-b1", farmId: "farm-akwa", lineId: "line-ponte-nord", name: "Enclos B1", type: "closed_building", capacity: 1600, capacityUnit: "subjects", equipment: ["Mangeoires linéaires", "Pipettes", "Éclairage 16 h"], status: "active" },
  { id: "pen-b2", farmId: "farm-akwa", lineId: "line-ponte-nord", name: "Enclos B2", type: "closed_building", capacity: 1000, capacityUnit: "subjects", equipment: ["Mangeoires linéaires", "Abreuvoirs"], status: "active" },
  { id: "pen-b3", farmId: "farm-akwa", lineId: "line-ponte-nord", name: "Enclos B3", type: "closed_building", capacity: 1000, capacityUnit: "subjects", equipment: ["Mangeoires linéaires"], status: "sanitary_break", sanitaryBreakSince: daysAgo(6) },
  { id: "pen-a1", farmId: "farm-akwa", lineId: "line-chair-est", name: "Enclos A1", type: "open_pen", capacity: 1200, capacityUnit: "subjects", equipment: ["Mangeoires", "Abreuvoirs"], status: "active" },
  { id: "pen-a2", farmId: "farm-akwa", lineId: "line-chair-est", name: "Enclos A2", type: "open_pen", capacity: 1200, capacityUnit: "subjects", equipment: ["Mangeoires", "Abreuvoirs", "Radiants"], status: "active" },
  { id: "pen-p1", farmId: "farm-akwa", lineId: "line-poussins", name: "Poussinière P1", type: "brooder", capacity: 450, capacityUnit: "subjects", equipment: ["Radiants", "Abreuvoirs siphon"], status: "active" },
  { id: "pen-i1", farmId: "farm-akwa", lineId: "line-poussins", name: "Incubateur I1", type: "incubator", capacity: 3000, capacityUnit: "eggs", equipment: ["Retournement auto"], status: "out_of_service" },
]

export const assignments: Assignment[] = [
  { id: "asg-1", farmId: "farm-akwa", userId: "usr-jean", scope: { kind: "line", lineId: "line-ponte-nord" }, validFrom: "2026-09-20" },
  { id: "asg-2", farmId: "farm-akwa", userId: "usr-jean", scope: { kind: "pen", penId: "pen-a2" }, validFrom: "2026-10-01" },
  { id: "asg-3", farmId: "farm-akwa", userId: "usr-mireille", scope: { kind: "line", lineId: "line-chair-est" }, validFrom: "2026-09-20" },
  { id: "asg-4", farmId: "farm-akwa", userId: "usr-mireille", scope: { kind: "line", lineId: "line-poussins" }, validFrom: "2026-09-20" },
]

/* ------------------------------------------------------------------ */
/* Lots                                                                */
/* ------------------------------------------------------------------ */

export const batches: Batch[] = [
  {
    id: "bat-pon-014", farmId: "farm-akwa", code: "PON-2026-014", name: "Pondeuses Nord 1",
    vocation: "layer", breed: "ISA Brown", hatchDate: daysAgo(122), hatchDateEstimated: false,
    origin: { kind: "purchase", supplierId: "sup-provenderie", unitCost: 650 },
    initialCount: 1500, currentCount: 1482, category: "layer", status: "producing",
    penId: "pen-b1", installedAt: daysAgo(121), cumulativeCost: 3_420_000, cumulativeRevenue: 4_480_000,
  },
  {
    id: "bat-pon-011", farmId: "farm-akwa", code: "PON-2026-011", name: "Pondeuses Nord 2",
    vocation: "layer", breed: "Lohmann Brown", hatchDate: daysAgo(94), hatchDateEstimated: true,
    origin: { kind: "purchase", supplierId: "sup-provenderie", unitCost: 640 },
    initialCount: 950, currentCount: 938, category: "pullet", status: "installed",
    penId: "pen-b2", installedAt: daysAgo(93), cumulativeCost: 1_610_000, cumulativeRevenue: 0,
  },
  {
    id: "bat-chr-009", farmId: "farm-akwa", code: "CHR-2026-009", name: "Chair Est – bande 9",
    vocation: "broiler", breed: "Cobb 500", hatchDate: daysAgo(31), hatchDateEstimated: false,
    origin: { kind: "purchase", supplierId: "sup-couvoir-mvog" },
    initialCount: 1100, currentCount: 1061, category: "broiler", status: "installed",
    penId: "pen-a2", installedAt: daysAgo(31),
    // cumulativeCost absent : réception d'achat non saisie, coût « à renseigner » (D-03)
  },
  {
    id: "bat-chr-012", farmId: "farm-akwa", code: "CHR-2026-012",
    vocation: "broiler", breed: "Cobb 500", hatchDate: daysAgo(-3), hatchDateEstimated: true,
    origin: { kind: "purchase", supplierId: "sup-couvoir-mvog", unitCost: 520 },
    initialCount: 1000, currentCount: 0, category: "chick", status: "planned",
    penId: "pen-a1", plannedArrival: daysAgo(-3),
  },
  {
    id: "bat-ppo-003", farmId: "farm-akwa", code: "PPO-2026-003", name: "Reproducteurs P1",
    vocation: "layer_chicks", breed: "ISA Brown parentale", hatchDate: daysAgo(210), hatchDateEstimated: false,
    origin: { kind: "purchase", supplierId: "sup-couvoir-mvog", unitCost: 1800 },
    initialCount: 400, currentCount: 377, category: "breeder", status: "producing",
    penId: "pen-p1", installedAt: daysAgo(205), cumulativeCost: 2_150_000, cumulativeRevenue: 1_320_000,
  },
  {
    id: "bat-pon-007", farmId: "farm-akwa", code: "PON-2026-007",
    vocation: "layer", breed: "ISA Brown", hatchDate: "2025-04-02", hatchDateEstimated: false,
    origin: { kind: "purchase", supplierId: "sup-provenderie", unitCost: 600 },
    initialCount: 1000, currentCount: 0, category: "spent_hen", status: "closed",
    penId: "pen-b3", installedAt: "2025-04-03", closedAt: daysAgo(7), cumulativeCost: 9_800_000, cumulativeRevenue: 12_350_000,
  },
]

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */

export const journalEntries: JournalEntry[] = [
  {
    id: "jrn-1", operationId: "op-1", farmId: "farm-akwa", batchId: "bat-pon-014", penId: "pen-b1",
    activityDate: daysAgo(0), recordedAt: hoursAgo(3), authorId: "usr-jean",
    feedKg: 175, waterLiters: 320, eggsCollected: 1230, eggsBroken: 14, eggsDowngraded: 22, mortality: 1,
    mortalityCause: "Cause inconnue", syncStatus: "synced",
  },
  {
    id: "jrn-2", operationId: "op-2", farmId: "farm-akwa", batchId: "bat-pon-011", penId: "pen-b2",
    activityDate: daysAgo(1), recordedAt: hoursAgo(27), authorId: "usr-jean",
    feedKg: 110, waterLiters: null, mortality: 0, syncStatus: "synced",
  },
  {
    id: "jrn-3", operationId: "op-3", farmId: "farm-akwa", batchId: "bat-chr-009", penId: "pen-a2",
    activityDate: daysAgo(2), recordedAt: hoursAgo(50), authorId: "usr-jean",
    feedKg: 145, waterLiters: 290, mortality: 4, mortalityCause: "Coup de chaleur",
    weighingSampleSize: 30, weighingTotalKg: 42.6, syncStatus: "synced",
  },
  {
    id: "jrn-4", operationId: "op-4", farmId: "farm-akwa", batchId: "bat-ppo-003", penId: "pen-p1",
    activityDate: daysAgo(0), recordedAt: hoursAgo(2), authorId: "usr-mireille",
    feedKg: 48, waterLiters: 95, eggsCollected: 251, eggsBroken: 3, eggsDowngraded: 6, mortality: 0, syncStatus: "synced",
  },
]

/* ------------------------------------------------------------------ */
/* Alertes                                                             */
/* ------------------------------------------------------------------ */

export const alerts: Alert[] = [
  {
    id: "alr-1", farmId: "farm-akwa", rule: "vaccination_missed", severity: "critical", status: "active",
    title: "Vaccin Gumboro (rappel) non enregistré",
    evidence: "Prévu à J28 · tolérance 2 j · lot à J31",
    target: { kind: "batch", id: "bat-chr-009", label: "CHR-2026-009 · Enclos A2" }, raisedAt: hoursAgo(20),
  },
  {
    id: "alr-2", farmId: "farm-akwa", rule: "journal_late", severity: "warning", status: "active",
    title: "Saisie quotidienne manquante",
    evidence: "Dernière saisie il y a 2 jours · délai 1 j",
    target: { kind: "pen", id: "pen-a2", label: "Enclos A2" }, raisedAt: hoursAgo(10),
  },
  {
    id: "alr-3", farmId: "farm-akwa", rule: "input_low_stock", severity: "warning", status: "acknowledged",
    title: "Aliment démarrage chair sous le seuil",
    evidence: "180 kg en stock · seuil 250 kg",
    target: { kind: "item", id: "itm-aliment-demarrage", label: "Aliment démarrage chair" }, raisedAt: hoursAgo(30),
  },
]
