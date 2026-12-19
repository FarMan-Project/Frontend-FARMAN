import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, type Ctx } from "@/lib/mock/server";
import type { Command, ProfilePayload } from "@/lib/mock/commands";
import type { DB } from "@/lib/domain/types";
import { measuresFor, PROFILE_TEMPLATES, type BreedingProfile, type ProfileKey, type ProfileMeasure } from "@/lib/domain/profiles";
import { dailyGainG, indicator, indicatorsFor, INDICATORS } from "@/lib/domain/metrics";
import { proposedTransition } from "@/lib/domain/rules";
import { todayISO, addDays } from "@/lib/format";

// FarMan v2, phase 4a : profils d'élevage versionnés, journal et indicateurs pilotés par le profil.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command) => commit(db, ctx, { operationId: `p4-${++seq}`, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const today = todayISO();

let nord: string;
let owner: Ctx;
let sup: Ctx;
const profile = (key: ProfileKey, organizationId = nord) => db.profiles.find((p) => p.organizationId === organizationId && p.key === key)!;
const batch = (code: string) => db.batches.find((b) => b.organizationId === nord && b.code.startsWith(code))!;
const record = (code: string, payload: object): Command => {
  const b = batch(code);
  return { type: "journal.record", payload: { batchId: b.id, penId: b.penId, activityDate: today, ...payload } as never };
};
const save = (p: BreedingProfile, changes: Partial<ProfilePayload>): Command => ({ type: "breedingProfile.save", payload: { profileId: p.id, version: p.version, summary: "test", ...changes } });
const temperature: ProfileMeasure = { code: "temperature", kind: "number", label: { fr: "Température", en: "Temperature" }, unit: "°C", min: 10, max: 45, active: true };

beforeEach(() => {
  db = buildSeed();
  nord = db.organizations.find((o) => o.code === "FM-001")!.id;
  owner = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: nord };
  sup = { userId: user(DEMO_ACCOUNTS.agencyManager), organizationId: nord };
});

describe("4a.1 · 4a.2 · profils livrés", () => {
  it("copies the five profiles into every organization, version 1 in the history", () => {
    for (const o of db.organizations) expect(db.profiles.filter((p) => p.organizationId === o.id).map((p) => p.key).sort()).toEqual(PROFILE_TEMPLATES.map((t) => t.key).sort());
    expect(db.profileHistory.filter((h) => h.organizationId === nord && h.version === 1)).toHaveLength(5);
    // Ferme Nord (activité mixte) : les quatre profils volaille et le profil porc servent (porcherie de démo, 4b).
    expect(db.profiles.filter((p) => p.organizationId === nord && p.enabled).map((p) => p.species)).toEqual(["poultry", "poultry", "poultry", "poultry", "pig"]);
    // Une porcherie a le profil porc activé par son type d'activité.
    const sanaga = db.organizations.find((o) => o.code === "FM-006")!.id;
    expect(profile("pig_farrow_finish", sanaga).enabled).toBe(true);
  });

  it("flags the pig values as provisional (D18) and keeps the poultry profiles validated", () => {
    expect(profile("pig_farrow_finish").validated).toBe(false);
    expect(PROFILE_TEMPLATES.filter((t) => t.species === "poultry").every((t) => t.validated)).toBe(true);
    expect(profile("pig_farrow_finish").vocabulary.space.fr).toBe("loge");
  });

  it("does not share objects between an organization profile and its template", () => {
    profile("poultry_layer").measures[0].label.fr = "Changé";
    expect(PROFILE_TEMPLATES.find((t) => t.key === "poultry_layer")!.measures[0].label.fr).toBe("Aliment distribué");
  });
});

describe("4a.3 · journal piloté par le profil", () => {
  it("opens egg collection only for laying batches in production", () => {
    expect(measuresFor(profile("poultry_layer"), "installed").map((m) => m.code)).not.toContain("eggs");
    expect(measuresFor(profile("poultry_layer"), "in_production").map((m) => m.code)).toContain("eggs");
    const eggs = { type: "eggs", eggsTotal: 10, eggsStandard: 10, eggsBroken: 0, eggsDowngraded: 0 };
    expect(run(sup, record("PON-2026-004", eggs)).status).toBe("confirmed");
    expect(run(sup, record("PON-2026-011", eggs)).message).toBe("measure_not_available");
    expect(run(sup, record("CHR-2026-012", eggs)).message).toBe("measure_not_in_profile");
  });

  it("installs a pig batch with its own code, refuses eggs and accepts the pig measures", () => {
    const pig = profile("pig_farrow_finish");
    expect(run(owner, save(pig, { enabled: true })).status).toBe("confirmed");
    const line = run(owner, { type: "space.save", payload: { spaceType: "line", name: "Porcherie", description: "", profileId: pig.id } });
    const pen = run(owner, { type: "space.save", payload: { spaceType: "pen", parentSpaceId: line.entityId!, name: "Loge 1", description: "", pen: { type: "closed", capacity: 30, unit: "birds", equipment: [], state: "active" } } });
    const breedId = db.breeds.find((b) => b.organizationId === nord)!.id;
    const install = (batchId: string, profileId: string) =>
      run(owner, { type: "batch.install", payload: { batchId, profileId, breedId, hatchDate: addDays(today, -2), hatchEstimated: false, count: 12, penId: pen.entityId!, name: "" } });
    // Pas de volaille dans une loge rattachée au profil porc.
    expect(install("b-chair", profile("poultry_broiler").id).message).toBe("pen_profile_mismatch");
    expect(install("b-porc", pig.id).status).toBe("confirmed");
    const b = db.batches.find((x) => x.id === "b-porc")!;
    // La démo compte déjà les truies (001) et la portée de T-03 (002).
    expect(b.code).toMatch(/^PRC-\d{4}-003$/);
    expect(b).toMatchObject({ profileId: pig.id, profileVersion: pig.version, name: "Bande Loge 1" });
    // Le protocole du profil donne les échéances encore à venir (J3 fer injectable, …).
    expect(db.healthDues.filter((d) => d.batchId === b.id).map((d) => d.ageDay)).toEqual([3, 21, 60, 120]);
    const p = { batchId: b.id, penId: b.penId, activityDate: today };
    expect(run(owner, { type: "journal.record", payload: { ...p, type: "eggs", eggsTotal: 1, eggsStandard: 1, eggsBroken: 0, eggsDowngraded: 0 } }).message).toBe("measure_not_in_profile");
    expect(run(owner, { type: "journal.record", payload: { ...p, type: "weighing", sampleSize: 4, sampleWeightKg: 8 } }).status).toBe("confirmed");
    expect(proposedTransition(b, pig, 175)).toBe("exiting");
  });

  it("refuses an install with a disabled profile", () => {
    const pen = db.spaces.find((s) => s.name === "Bâtiment C3")!;
    const breedId = db.breeds.find((b) => b.organizationId === nord)!.id;
    expect(run(owner, save(profile("poultry_broiler_breeder"), { enabled: false })).status).toBe("confirmed");
    const r = run(sup, { type: "batch.install", payload: { batchId: "b-x", profileId: profile("poultry_broiler_breeder").id, breedId, hatchDate: today, hatchEstimated: false, count: 10, penId: pen.id, name: "" } });
    expect(r.message).toBe("profile_disabled");
  });
});

describe("4a.6 · adapter un profil", () => {
  it("adds a number measure in a new version, then records and bounds it", () => {
    const layer = profile("poultry_layer");
    const r = run(owner, save(layer, { measures: [...layer.measures, temperature], summary: "Ajout de la température" }));
    expect(r.status).toBe("confirmed");
    expect(layer.version).toBe(2);
    const history = db.profileHistory.filter((h) => h.profileId === layer.id);
    expect(history.map((h) => h.version)).toEqual([1, 2]);
    expect(history[0].snapshot.measures.map((m) => m.code)).not.toContain("temperature");
    expect(history[1]).toMatchObject({ summary: "Ajout de la température", by: owner.userId });

    expect(run(sup, record("PON-2026-004", { type: "measure", measureCode: "temperature", value: 31 })).status).toBe("confirmed");
    expect(db.journal.at(-1)).toMatchObject({ type: "measure", measureCode: "temperature", value: 31 });
    expect(run(sup, record("PON-2026-004", { type: "measure", measureCode: "temperature", value: 60 })).message).toBe("value_out_of_range");
    expect(run(sup, record("PON-2026-004", { type: "measure", measureCode: "humidite", value: 60 })).message).toBe("measure_not_in_profile");
    // Une autre production n'a pas cette mesure.
    expect(run(sup, record("CHR-2026-012", { type: "measure", measureCode: "temperature", value: 31 })).message).toBe("measure_not_in_profile");
  });

  it("never deletes what batches have used, but lets a measure be deactivated", () => {
    const layer = profile("poultry_layer");
    expect(run(owner, save(layer, { measures: layer.measures.filter((m) => m.code !== "water") })).message).toBe("profile_item_in_use");
    expect(run(owner, save(layer, { measures: layer.measures.map((m) => (m.code === "water" ? { ...m, active: false } : m)) })).status).toBe("confirmed");
    expect(run(sup, record("PON-2026-004", { type: "water", waterL: 10 })).message).toBe("measure_not_in_profile");

    // Une mesure ajoutée et jamais saisie se retire ; une fois saisie, elle reste.
    run(owner, save(layer, { measures: [...layer.measures, temperature] }));
    expect(run(owner, save(layer, { measures: layer.measures.filter((m) => m.code !== "temperature") })).status).toBe("confirmed");
    run(owner, save(layer, { measures: [...layer.measures, temperature] }));
    run(sup, record("PON-2026-004", { type: "measure", measureCode: "temperature", value: 30 }));
    expect(run(owner, save(layer, { measures: layer.measures.filter((m) => m.code !== "temperature") })).message).toBe("profile_item_in_use");
  });

  it("checks the changes, the version and who may save", () => {
    const layer = profile("poultry_layer");
    expect(run(owner, save(layer, { measures: [...layer.measures, { ...temperature, unit: "" }] })).message).toBe("unit_required");
    expect(run(owner, save(layer, { measures: [...layer.measures, { ...temperature, code: "feed" }] })).message).toBe("duplicate_code");
    expect(run(owner, save(layer, { measures: [...layer.measures, { ...temperature, kind: "eggs", code: "eggs2" }] })).message).toBe("invalid_measure");
    expect(run(owner, save(layer, { vocabulary: { ...layer.vocabulary, space: { fr: "bâtiment", en: "house" } } })).status).toBe("confirmed");
    expect(layer.vocabulary.space.fr).toBe("bâtiment");
    expect(run(owner, { type: "breedingProfile.save", payload: { profileId: layer.id, version: 1, summary: "", vocabulary: layer.vocabulary } }).status).toBe("conflict");
    expect(run(owner, save(layer, { vocabulary: layer.vocabulary })).message).toBe("no_change");
    expect(run(sup, save(layer, { enabled: false })).message).toBe("forbidden");
    // Un profil qui a des lots en cours ne se désactive pas.
    expect(run(owner, save(profile("poultry_broiler"), { enabled: false })).message).toBe("profile_in_use");
  });

  it("keeps the health plan sorted and refuses an incomplete step", () => {
    const broiler = profile("poultry_broiler");
    const step = { day: 3, label: { fr: "Vitamines", en: "Vitamins" }, product: "Anticoccidien (amprolium)" };
    expect(run(owner, save(broiler, { healthPlan: [...broiler.healthPlan, step] })).status).toBe("confirmed");
    expect(broiler.healthPlan[0]).toMatchObject({ day: 3 });
    expect(run(owner, save(broiler, { healthPlan: [...broiler.healthPlan, { ...step, product: "" }] })).message).toBe("invalid_health_step");
  });
});

describe("4a.4 · registre des indicateurs", () => {
  it("documents every indicator and follows the profile list", () => {
    for (const i of INDICATORS) expect([i.label.fr, i.unit, i.formula.fr, i.source.fr].every((x) => x.length > 0)).toBe(true);
    expect(indicatorsFor(profile("pig_farrow_finish")).map((i) => i.code)).toContain("adg");
    expect(indicatorsFor(profile("poultry_broiler")).map((i) => i.code)).not.toContain("laying_rate");
  });

  it("returns null (N/A, R6) outside the profile or without data", () => {
    const b = batch("CHR-2026-012");
    const input = { batch: b, journal: db.journal, profile: profile("poultry_broiler"), date: today };
    expect(indicator("laying_rate", input)).toBeNull();
    expect(indicator("fcr", input)).not.toBeNull();
    expect(indicator("fcr", { ...input, journal: [] })).toBeNull();
    expect(indicator("fcr", { ...input, profile: profile("poultry_layer") })).toBeNull();
  });

  it("computes the daily gain between the two latest weighings", () => {
    const b = { ...batch("CHR-2026-012"), id: "g", hatchDate: "2026-01-01" };
    const w = (activityDate: string, kg: number) => ({ id: activityDate, organizationId: nord, operationId: "", batchId: "g", penId: "", type: "weighing" as const, activityDate, recordedAt: "", author: "", sampleSize: 10, sampleWeightKg: kg });
    expect(dailyGainG(b, [], 40)).toBeNull();
    expect(dailyGainG(b, [w("2026-01-11", 1.4)], 40)).toBe(10); // (140 − 40) / 10 j
    expect(dailyGainG(b, [w("2026-01-11", 1.4), w("2026-01-21", 3.4)], 40)).toBe(20); // (340 − 140) / 10 j
  });
});
