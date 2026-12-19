import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, type Ctx } from "@/lib/mock/server";
import { evaluateAlerts } from "@/lib/mock/alerts";
import type { Command } from "@/lib/mock/commands";
import type { DB } from "@/lib/domain/types";
import { ageInDays, allowedTransitions, proposedTransition, setupChecklist } from "@/lib/domain/rules";
import { indicator } from "@/lib/domain/metrics";
import { profileById } from "@/lib/domain/profiles";
import { findPen, profileIdOf } from "@/lib/domain/spaces";

// Test de référence (4a) : les résultats du MVP avicole, figés le 19/12/2026 dans
// tests/fixtures/mvp-reference.json, doivent rester identiques une fois le journal,
// les règles et les indicateurs pilotés par les profils d'élevage. Depuis 4b, la démo compte aussi une
// porcherie : la référence ne porte que sur la volaille (lots, enclos et alertes porcins écartés).
const FIXTURE = path.resolve(__dirname, "fixtures/mvp-reference.json");
const TODAY = "2026-12-19";

const round = (n: number | null) => (n === null ? null : Math.round(n * 1e6) / 1e6);

const isPigBatch = (db: DB, id: string) => profileById(db, db.batches.find((b) => b.id === id)?.profileId)?.species === "pig";
const isPigPen = (db: DB, id: string) => {
  const pen = findPen(db, id);
  return !!pen && profileById(db, profileIdOf(db, pen))?.species === "pig";
};

function alertsOf(db: DB, organizationId: string) {
  const label = (type: string, id: string) =>
    type === "batch" ? db.batches.find((b) => b.id === id)?.code : type === "pen" ? findPen(db, id)?.name : db.items.find((i) => i.id === id)?.name;
  return db.alerts
    .filter((a) => a.organizationId === organizationId && a.status !== "resolved")
    .filter((a) => !(a.subjectType === "batch" && isPigBatch(db, a.subjectId)) && !(a.subjectType === "pen" && isPigPen(db, a.subjectId)))
    .map((a) => `${a.rule}|${label(a.subjectType, a.subjectId)}|${a.value}|${a.threshold}|${a.severity}`)
    .sort();
}

function batchesOf(db: DB, organizationId: string) {
  return db.batches
    .filter((b) => b.organizationId === organizationId && b.state !== "closed" && !isPigBatch(db, b.id))
    .sort((a, z) => a.code.localeCompare(z.code))
    .map((b) => {
      const profile = profileById(db, b.profileId)!;
      const input = { batch: b, journal: db.journal, profile, date: TODAY };
      const counts: Record<string, number> = {};
      for (const j of db.journal.filter((x) => x.batchId === b.id)) counts[j.type] = (counts[j.type] ?? 0) + 1;
      return {
        code: b.code,
        state: b.state,
        currentCount: b.currentCount,
        category: db.categories.find((c) => c.id === b.categoryId)?.name ?? null,
        mortality: round(indicator("mortality", input)),
        weight: round(indicator("mean_weight", input)),
        fcr: round(indicator("fcr", input)),
        ration: round(indicator("ration", input)),
        laying: round(indicator("laying_rate", input)),
        transitions: allowedTransitions(profile, b.state),
        proposed: proposedTransition(b, profile, ageInDays(b.hatchDate, TODAY)),
        journal: counts,
      };
    });
}

function snapshot() {
  const db = buildSeed(TODAY);
  const nord = db.organizations.find((o) => o.code === "FM-001")!.id;
  const sud = db.organizations.find((o) => o.code === "FM-002")!.id;
  evaluateAlerts(db, nord, TODAY);
  evaluateAlerts(db, sud, TODAY);
  const check = setupChecklist(db, nord, db.categories.filter((c) => c.organizationId === nord));
  const seed = {
    batches: [...batchesOf(db, nord), ...batchesOf(db, sud)],
    alerts: [...alertsOf(db, nord), ...alertsOf(db, sud)],
    checklist: { hasLine: check.hasLine, hasPen: check.hasPen, categoriesOk: check.categoriesOk, missing: check.missingCategoryFor.length },
  };

  // Rejeu de saisies sur une démo neuve : statuts, refus, anomalies et alertes produites.
  const live = buildSeed(TODAY);
  const org = live.organizations.find((o) => o.code === "FM-001")!.id;
  const sup: Ctx = { userId: live.users.find((u) => u.email === DEMO_ACCOUNTS.agencyManager)!.id, organizationId: org };
  const owner: Ctx = { userId: live.users.find((u) => u.email === DEMO_ACCOUNTS.businessOwner)!.id, organizationId: org };
  const byCode = (prefix: string) => live.batches.find((b) => b.organizationId === org && b.code.startsWith(prefix))!;
  const layer = byCode("PON-2026-004");
  const broiler = byCode("CHR-2026-012");
  const young = byCode("PON-2026-011");
  const feedItem = live.items.find((i) => i.organizationId === org && i.name === "Aliment ponte")!.id;
  const cause = live.lossCauses.find((c) => c.organizationId === org)!.id;
  const eggsRow = () => live.outputStock.filter((o) => o.organizationId === org && o.product === "eggs_standard").reduce((s, o) => s + o.available, 0);
  const eggsBefore = eggsRow();
  let n = 0;
  const run = (ctx: Ctx, command: Command) => {
    const r = commit(live, ctx, { operationId: `ref-${++n}`, command });
    return [r.status, r.message ?? null, r.anomaly ?? null];
  };
  const j = (batchId: string, payload: object): Command => ({ type: "journal.record", payload: { batchId, penId: live.batches.find((b) => b.id === batchId)!.penId, activityDate: TODAY, ...payload } as never });
  const results = {
    eggsOk: run(sup, j(layer.id, { type: "eggs", eggsTotal: 100, eggsStandard: 90, eggsBroken: 4, eggsDowngraded: 6 })),
    eggsUnbalanced: run(sup, j(layer.id, { type: "eggs", eggsTotal: 100, eggsStandard: 90, eggsBroken: 5, eggsDowngraded: 10 })),
    feedOk: run(sup, j(layer.id, { type: "feed", feedItemId: feedItem, feedKg: 10 })),
    feedZero: run(sup, j(layer.id, { type: "feed", feedItemId: feedItem, feedKg: 0 })),
    waterOk: run(sup, j(layer.id, { type: "water", waterL: 50 })),
    waterUnavailable: run(sup, j(layer.id, { type: "water", waterL: "unavailable" })),
    mortalityOk: run(sup, j(layer.id, { type: "mortality", mortality: 3, mortalityCauseId: cause })),
    mortalityNoCause: run(sup, j(layer.id, { type: "mortality", mortality: 3 })),
    mortalityTooMany: run(sup, j(layer.id, { type: "mortality", mortality: 999999, mortalityCauseId: cause })),
    weighingOk: run(sup, j(broiler.id, { type: "weighing", sampleSize: 30, sampleWeightKg: 52.5 })),
    weighingZero: run(sup, j(broiler.id, { type: "weighing", sampleSize: 0, sampleWeightKg: 1 })),
    observationOk: run(sup, j(layer.id, { type: "observation", note: "Comportement normal." })),
    observationEmpty: run(sup, j(layer.id, { type: "observation", note: "  " })),
    broilerDeaths: run(sup, j(broiler.id, { type: "mortality", mortality: 10, mortalityCauseId: cause })),
    broilerExit: run(owner, { type: "batch.changeState", payload: { batchId: broiler.id, to: "exiting", version: live.batches.find((b) => b.id === broiler.id)!.version } }),
    layerSkipToExit: run(owner, { type: "batch.changeState", payload: { batchId: young.id, to: "exiting", version: young.version } }),
    layerToProduction: run(owner, { type: "batch.changeState", payload: { batchId: young.id, to: "in_production", version: young.version } }),
  };
  return {
    seed,
    replay: {
      results,
      eggsAdded: eggsRow() - eggsBefore,
      counts: { layer: layer.currentCount, broiler: live.batches.find((b) => b.id === broiler.id)!.currentCount },
      weight: round(indicator("mean_weight", { batch: live.batches.find((b) => b.id === broiler.id)!, journal: live.journal, profile: profileById(live, broiler.profileId)!, date: TODAY })),
      alerts: alertsOf(live, org),
    },
  };
}

describe("test de référence : volaille, MVP → profils d'élevage", () => {
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${TODAY}T10:00:00`));
  });
  afterAll(() => vi.useRealTimers());

  it("reproduces the MVP journal, alerts and indicators", () => {
    const now = JSON.parse(JSON.stringify(snapshot()));
    if (!existsSync(FIXTURE)) {
      writeFileSync(FIXTURE, JSON.stringify(now, null, 2) + "\n");
      throw new Error("Référence absente : elle vient d'être écrite, relancez le test.");
    }
    expect(now).toEqual(JSON.parse(readFileSync(FIXTURE, "utf-8")));
  });
});
