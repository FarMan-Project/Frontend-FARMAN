import { beforeEach, describe, expect, it } from "vitest";
import { buildSeed, DEMO_ACCOUNTS } from "@/lib/mock/seed";
import { commit, scopeAgencyIds, type Ctx } from "@/lib/mock/server";
import type { Command } from "@/lib/mock/commands";
import type { DB } from "@/lib/domain/types";
import { pensOf } from "@/lib/domain/spaces";
import { scopeFor, stripAmounts } from "@/lib/services/scope";
import { todayISO } from "@/lib/format";

// FarMan v2, phase 3 : agences, responsables (D11), arbre des espaces (D12), personnel (D5) et demandes de personnel.
let db: DB;
let seq = 0;
const run = (ctx: Ctx, command: Command, operationId = `p3-${++seq}`) => commit(db, ctx, { operationId, command });
const user = (email: string) => db.users.find((u) => u.email === email)!.id;
const agency = (code: string) => db.agencies.find((a) => a.code === code)!.id;
const today = todayISO();

let owner: Ctx;
let supA: Ctx; // Jean-Pierre, responsable du siège (agence A)
let supB: Ctx; // Fatima, responsable du site de Soa (agence B)
let hq: string;
let soa: string;
let depot: string;

beforeEach(() => {
  db = buildSeed();
  const nord = db.organizations.find((o) => o.code === "FM-001")!.id;
  owner = { userId: user(DEMO_ACCOUNTS.businessOwner), organizationId: nord };
  supA = { userId: user(DEMO_ACCOUNTS.agencyManager), organizationId: nord };
  supB = { userId: user(DEMO_ACCOUNTS.agencyManager2), organizationId: nord };
  hq = agency("FM-001-SIEGE");
  soa = agency("FM-001-SOA");
  depot = agency("FM-001-DEP");
});

const batchIn = (agencyId: string) => db.batches.find((b) => b.agencyId === agencyId && b.state !== "closed")!;
const feed = (batchId: string): Command => {
  const b = db.batches.find((x) => x.id === batchId)!;
  const item = db.items.find((i) => i.organizationId === b.organizationId && i.category === "feed")!;
  return { type: "journal.record", payload: { batchId, penId: b.penId, type: "feed", activityDate: today, feedItemId: item.id, feedKg: 5 } };
};
const mortality = (batchId: string): Command => {
  const b = db.batches.find((x) => x.id === batchId)!;
  return { type: "journal.record", payload: { batchId, penId: b.penId, type: "mortality", activityDate: today, mortality: 1, mortalityCauseId: db.lossCauses.find((c) => c.organizationId === b.organizationId)!.id } };
};

describe("seed", () => {
  it("gives Ferme Nord three agencies, one manager each at most, and a pending staff request", () => {
    expect(db.agencies.filter((a) => a.organizationId === owner.organizationId)).toHaveLength(3);
    expect(scopeAgencyIds(db, supA.userId!, supA.organizationId!)).toEqual([hq]);
    expect(scopeAgencyIds(db, supB.userId!, supB.organizationId!)).toEqual([soa]);
    for (const a of db.agencies) expect(db.responsibilities.filter((r) => r.agencyId === a.id && !r.validTo).length).toBeLessThanOrEqual(1);
    expect(db.staffRequests.filter((r) => r.status === "pending" && r.agencyId === soa)).toHaveLength(1);
    expect(batchIn(soa)).toBeDefined();
  });
});

describe("R1 · un responsable ne voit et n'écrit que dans ses agences", () => {
  it("leaves agency B out of manager A's reading scope", () => {
    const s = scopeFor(db, supA.organizationId!, supA.userId!, "agency_manager");
    expect(s.agencyIds).toEqual([hq]);
    const soaPens = pensOf(db, owner.organizationId!).filter((p) => p.agencyId === soa).map((p) => p.id);
    expect(soaPens.length).toBeGreaterThan(0);
    expect(s.penIds.some((id) => soaPens.includes(id))).toBe(false);
  });

  it("refuses manager A's writes in agency B, even with a forged command", () => {
    const b = batchIn(soa);
    // X-Agency-Id falsifié.
    expect(run({ ...supA, agencyId: soa }, mortality(b.id)).message).toBe("forbidden");
    // Son agence en en-tête, mais un lot de B dans la charge utile.
    expect(run({ ...supA, agencyId: hq }, mortality(b.id)).message).toBe("forbidden");
    expect(run(supA, feed(b.id)).message).toBe("forbidden");
    // Un espace dans B, directement ou sous un parent de B.
    const soaGroup = db.spaces.find((x) => x.agencyId === soa && x.spaceType === "line")!;
    expect(run(supA, { type: "space.save", payload: { agencyId: soa, spaceType: "building", name: "Intrus", description: "" } }).message).toBe("forbidden");
    expect(run(supA, { type: "space.save", payload: { parentSpaceId: soaGroup.id, spaceType: "pen", name: "Intrus", description: "", pen: { type: "closed", capacity: 10, unit: "birds", equipment: [], state: "active" } } }).message).toBe("forbidden");
    expect(run(supA, { type: "space.save", payload: { ...soaGroup, id: soaGroup.id, spaceType: "line", name: "Renommée" } }).message).toBe("forbidden");
    // Une demande de personnel pour B.
    expect(run(supA, { type: "staffRequest.create", payload: { agencyId: soa, count: 1, jobTitle: "Gardien", startDate: today, reason: "Intrusion" } }).message).toBe("forbidden");
    expect(db.batches.find((x) => x.id === b.id)!.currentCount).toBe(b.currentCount);
  });

  it("keeps the business owner's decisions out of the manager's reach", () => {
    const req = db.staffRequests.find((r) => r.status === "pending")!;
    const staff = db.staff.find((s) => !s.agencyId)!;
    expect(run(supB, { type: "staffRequest.accept", payload: { requestId: req.id, staffIds: [staff.id] } }).message).toBe("forbidden");
    expect(run(supB, { type: "staff.assign", payload: { staffId: staff.id, agencyId: soa, startDate: today } }).message).toBe("forbidden");
    expect(run(supB, { type: "responsibility.set", payload: { agencyId: depot, userId: supB.userId!, validFrom: today } }).message).toBe("forbidden");
    expect(run(supB, { type: "agency.save", payload: { code: "X", name: "X", cityId: "soa", phone: "", whatsapp: "", agencyType: "site", isPublic: false } }).message).toBe("forbidden");
  });

  it("never hands staff costs to a manager (R4)", () => {
    const seen = JSON.stringify(stripAmounts(db.staff));
    expect(seen).not.toContain("monthlyCost");
  });
});

describe("D11 · nomination des responsables", () => {
  it("lets a manager of two agencies see and write in both", () => {
    expect(run(owner, { type: "responsibility.set", payload: { agencyId: depot, userId: supB.userId!, validFrom: today } }).status).toBe("confirmed");
    expect(scopeAgencyIds(db, supB.userId!, supB.organizationId!).sort()).toEqual([soa, depot].sort());
    expect(scopeFor(db, supB.organizationId!, supB.userId!, "agency_manager").agencyIds.sort()).toEqual([soa, depot].sort());
    expect(run({ ...supB, agencyId: depot }, { type: "space.save", payload: { agencyId: depot, spaceType: "building", name: "Magasin", description: "" } }).status).toBe("confirmed");
    expect(run({ ...supB, agencyId: depot }, mortality(batchIn(soa).id)).status).toBe("confirmed");
    // L'invitation en attente pour le dépôt a perdu sa nomination.
    expect(db.responsibilities.find((r) => r.userId === "pending:demo-superviseur")!.validTo).toBeDefined();
  });

  it("keeps a single manager per agency: a new appointment ends the previous one", () => {
    run(owner, { type: "responsibility.set", payload: { agencyId: hq, userId: supB.userId!, validFrom: today } });
    expect(scopeAgencyIds(db, supA.userId!, supA.organizationId!)).toEqual([]);
    expect(run(supA, mortality(batchIn(hq).id)).message).toBe("forbidden");
    expect(scopeAgencyIds(db, supB.userId!, supB.organizationId!)).toContain(hq);
  });

  it("refuses to appoint someone who is not an agency manager of the organization", () => {
    expect(run(owner, { type: "responsibility.set", payload: { agencyId: soa, userId: owner.userId!, validFrom: today } }).message).toBe("not_agency_manager");
    expect(run(owner, { type: "responsibility.set", payload: { agencyId: soa, userId: user(DEMO_ACCOUNTS.admin), validFrom: today } }).message).toBe("not_member");
  });

  it("hands an invitation's agencies to the account that accepts it", () => {
    const inv = run(owner, { type: "member.invite", payload: { contact: "nouvelle@farman.cm", role: "agency_manager", agencyIds: [depot], validFrom: today } });
    expect(scopeAgencyIds(db, `pending:${inv.entityId}`, owner.organizationId!)).toEqual([depot]);
    const acc = run({ userId: null, organizationId: null }, { type: "invitation.accept", payload: { token: inv.entityId!, name: "Nouvelle", password: "motdepasse1" } });
    expect(scopeAgencyIds(db, acc.message!, owner.organizationId!)).toEqual([depot]);
  });
});

describe("agences", () => {
  const payload = { code: "fm-001-mfou", name: "Site de Mfou", cityId: "mfou", phone: "+237 600 00 00 00", whatsapp: "", agencyType: "site" as const, isPublic: true };

  it("creates an agency located in its city, with a unique code", () => {
    const r = run(owner, { type: "agency.save", payload });
    expect(r.status).toBe("confirmed");
    const a = db.agencies.find((x) => x.id === r.entityId)!;
    expect(a).toMatchObject({ code: "FM-001-MFOU", status: "active", isHeadquarter: false });
    expect(a.latitude).toBeDefined();
    expect(run(owner, { type: "agency.save", payload: { ...payload, name: "Doublon" } }).message).toBe("code_taken");
    expect(run(owner, { type: "agency.save", payload: { ...payload, code: "FM-001-X", latitude: 120 } }).message).toBe("invalid_position");
  });

  it("locks the headquarters and refuses to close an agency that still houses batches", () => {
    expect(run(owner, { type: "agency.suspend", payload: { agencyId: hq, reason: "Essai" } }).message).toBe("headquarters_locked");
    expect(run(owner, { type: "agency.close", payload: { agencyId: soa, reason: "Fin du bail" } }).message).toBe("agency_has_active_batch");
    expect(run(owner, { type: "agency.suspend", payload: { agencyId: soa, reason: "" } }).message).toBe("reason_required");
  });

  it("blocks the manager of a suspended agency, then lets them back in", () => {
    const b = batchIn(soa);
    expect(run(owner, { type: "agency.suspend", payload: { agencyId: soa, reason: "Contrôle sanitaire" } }).status).toBe("confirmed");
    expect(scopeAgencyIds(db, supB.userId!, supB.organizationId!)).toEqual([]);
    expect(run(supB, mortality(b.id)).status).toBe("rejected");
    expect(db.notifications.some((n) => n.userId === supB.userId && n.title.includes("suspendue") && n.body === "Contrôle sanitaire")).toBe(true);
    expect(run(owner, { type: "agency.activate", payload: { agencyId: soa, reason: "" } }).status).toBe("confirmed");
    expect(run(supB, mortality(b.id)).status).toBe("confirmed");
  });

  it("closes an empty depot and ends its appointments", () => {
    expect(run(owner, { type: "agency.close", payload: { agencyId: depot, reason: "Regroupement au siège" } }).status).toBe("confirmed");
    expect(db.agencies.find((a) => a.id === depot)!.status).toBe("closed");
    expect(db.responsibilities.filter((r) => r.agencyId === depot && !r.validTo)).toHaveLength(0);
    expect(run(owner, { type: "agency.activate", payload: { agencyId: depot, reason: "" } }).message).toBe("transition_invalid");
  });

  it("refuses to turn a site with pens into a depot", () => {
    const a = db.agencies.find((x) => x.id === soa)!;
    expect(run(owner, { type: "agency.save", payload: { id: soa, code: a.code, name: a.name, cityId: "soa", phone: "", whatsapp: "", agencyType: "depot", isPublic: true } }).message).toBe("depot_has_pens");
  });
});

describe("D12 · arbre des espaces", () => {
  const penOf = (parentSpaceId: string | undefined, name: string, extra: object = {}): Command => ({
    type: "space.save",
    payload: { parentSpaceId, spaceType: "pen", name, description: "", pen: { type: "closed", capacity: 100, unit: "birds", equipment: [], state: "active" }, ...extra },
  });

  it("lets a manager build a building › line › pen tree in their agency, the pen inheriting the breeding profile", () => {
    const building = run(supB, { type: "space.save", payload: { spaceType: "building", name: "Hangar 2", description: "" } });
    expect(building.status).toBe("confirmed");
    // Sans profil d'élevage dans l'ascendance, l'enclos est refusé.
    expect(run(supB, penOf(building.entityId, "Orphelin")).message).toBe("profile_required");
    const line = run(supB, { type: "space.save", payload: { parentSpaceId: building.entityId, spaceType: "line", name: "Ligne 2", description: "", profileId: db.profiles.find((x) => x.organizationId === supB.organizationId && x.key === "poultry_broiler")!.id } });
    const pen = run(supB, penOf(line.entityId, "Enclos 3"));
    expect(pen.status).toBe("confirmed");
    const p = db.spaces.find((x) => x.id === pen.entityId)!;
    expect(p).toMatchObject({ agencyId: soa, levelNumber: 2 });
    expect(scopeFor(db, supB.organizationId!, supB.userId!, "agency_manager").penIds).toContain(p.id);
  });

  it("refuses a cycle, a pen as parent and a pen in a depot", () => {
    const hangar = db.spaces.find((x) => x.agencyId === soa && x.spaceType === "building")!;
    const line = db.spaces.find((x) => x.parentSpaceId === hangar.id)!;
    expect(run(supB, { type: "space.save", payload: { id: hangar.id, parentSpaceId: line.id, spaceType: "building", name: hangar.name, description: "" } }).message).toBe("space_cycle");
    const pen = db.spaces.find((x) => x.agencyId === soa && x.spaceType === "pen")!;
    expect(run(supB, penOf(pen.id, "Dans un enclos")).message).toBe("parent_not_group");
    expect(run(owner, penOf(undefined, "Au dépôt", { agencyId: depot, profileId: db.profiles.find((x) => x.organizationId === owner.organizationId && x.key === "poultry_broiler")!.id })).message).toBe("depot_no_pens");
    expect(run(owner, { type: "space.save", payload: { id: line.id, spaceType: "pen", name: "x", description: "" } }).message).toBe("space_type_locked");
  });

  it("refuses to archive a space that houses an active batch", () => {
    const b = batchIn(soa);
    const line = db.spaces.find((x) => x.id === db.spaces.find((p) => p.id === b.penId)!.parentSpaceId)!;
    expect(run(supB, { type: "space.save", payload: { id: line.id, parentSpaceId: line.parentSpaceId, spaceType: "line", name: line.name, description: "", profileId: line.profileId, active: false } }).message).toBe("space_has_active_batch");
  });
});

describe("D5 · personnel et demandes", () => {
  it("applies a staff assignment sent twice only once", () => {
    const staff = db.staff.find((s) => !s.agencyId)!;
    const cmd: Command = { type: "staff.assign", payload: { staffId: staff.id, agencyId: soa, startDate: today } };
    const first = run(owner, cmd, "assign-1");
    const again = run(owner, cmd, "assign-1");
    expect(again).toEqual(first);
    expect(db.audit.filter((a) => a.action === "staff.assign" && a.target.startsWith(staff.name))).toHaveLength(1);
    expect(db.staff.find((s) => s.id === staff.id)).toMatchObject({ agencyId: soa, startDate: today });
  });

  it("refuses to reject a staff request without a reason", () => {
    const req = db.staffRequests.find((r) => r.status === "pending")!;
    expect(run(owner, { type: "staffRequest.reject", payload: { requestId: req.id, reason: "" } }).message).toBe("reason_required");
    expect(run(owner, { type: "staffRequest.reject", payload: { requestId: req.id, reason: "  " } }).message).toBe("reason_required");
    expect(db.staffRequests.find((r) => r.id === req.id)!.status).toBe("pending");
    expect(run(owner, { type: "staffRequest.reject", payload: { requestId: req.id, reason: "Budget du trimestre atteint" } }).status).toBe("confirmed");
    expect(db.notifications.some((n) => n.userId === supB.userId && n.body === "Budget du trimestre atteint")).toBe(true);
  });

  it("accepts a request with at most the requested number of people, once", () => {
    const req = db.staffRequests.find((r) => r.status === "pending")!;
    const free = db.staff.filter((s) => !s.agencyId).map((s) => s.id);
    expect(run(owner, { type: "staffRequest.accept", payload: { requestId: req.id, staffIds: [] } }).message).toBe("invalid_staff_count");
    expect(run(owner, { type: "staffRequest.accept", payload: { requestId: req.id, staffIds: [...free, db.staff[0].id].slice(0, req.count + 1) } }).message).toBe("invalid_staff_count");
    expect(run(owner, { type: "staffRequest.accept", payload: { requestId: req.id, staffIds: free.slice(0, 2) } }).status).toBe("confirmed");
    for (const id of free.slice(0, 2)) expect(db.staff.find((s) => s.id === id)).toMatchObject({ agencyId: soa, startDate: req.startDate });
    expect(run(owner, { type: "staffRequest.reject", payload: { requestId: req.id, reason: "Trop tard" } }).message).toBe("request_decided");
  });

  it("validates the manager's request", () => {
    const base = { agencyId: soa, count: 1, jobTitle: "Gardien", startDate: today, reason: "Vols de nuit" };
    expect(run(supB, { type: "staffRequest.create", payload: { ...base, reason: "" } }).message).toBe("reason_required");
    expect(run(supB, { type: "staffRequest.create", payload: { ...base, count: 0 } }).message).toBe("fields_required");
    expect(run(supB, { type: "staffRequest.create", payload: { ...base, endDate: "2000-01-01" } }).message).toBe("invalid_period");
    const ok = run(supB, { type: "staffRequest.create", payload: base });
    expect(ok.status).toBe("confirmed");
    expect(db.notifications.some((n) => n.userId === owner.userId && n.href === "/proprietaire/personnel?onglet=demandes")).toBe(true);
  });
});

describe("phase 3 · critère de fin", () => {
  it("two agencies, their managers, a staff request handled, each manager inside their own agency", () => {
    const sud = db.organizations.find((o) => o.code === "FM-002")!.id;
    const me: Ctx = { userId: owner.userId, organizationId: sud };
    const a = run(me, { type: "agency.save", payload: { code: "FM-002-EST", name: "Site Est", cityId: "bertoua", phone: "", whatsapp: "", agencyType: "site", isPublic: false } }).entityId!;
    const b = run(me, { type: "agency.save", payload: { code: "FM-002-OUEST", name: "Site Ouest", cityId: "bafoussam", phone: "", whatsapp: "", agencyType: "site", isPublic: false } }).entityId!;
    const invite = (contact: string, agencyId: string) => {
      const inv = run(me, { type: "member.invite", payload: { contact, role: "agency_manager", agencyIds: [agencyId], validFrom: today } });
      return run({ userId: null, organizationId: null }, { type: "invitation.accept", payload: { token: inv.entityId!, name: contact, password: "motdepasse1" } }).message!;
    };
    const mA: Ctx = { userId: invite("est@sud.cm", a), organizationId: sud };
    const mB: Ctx = { userId: invite("ouest@sud.cm", b), organizationId: sud };
    expect(scopeAgencyIds(db, mA.userId!, sud)).toEqual([a]);
    expect(scopeAgencyIds(db, mB.userId!, sud)).toEqual([b]);

    const req = run(mA, { type: "staffRequest.create", payload: { agencyId: a, count: 1, jobTitle: "Ouvrier", startDate: today, reason: "Démarrage du site" } }).entityId!;
    const staff = run(me, { type: "staff.save", payload: { name: "Jean Mbarga", jobTitle: "Ouvrier", monthlyCost: 50000 } }).entityId!;
    expect(run(me, { type: "staffRequest.accept", payload: { requestId: req, staffIds: [staff] } }).status).toBe("confirmed");
    expect(db.staff.find((s) => s.id === staff)!.agencyId).toBe(a);

    // Chacun reste dans son agence, même en se faisant passer pour l'autre.
    expect(run({ ...mB, agencyId: a }, { type: "space.save", payload: { spaceType: "building", name: "Intrus", description: "" } }).message).toBe("forbidden");
    expect(run({ ...mA, agencyId: a }, { type: "space.save", payload: { spaceType: "building", name: "Bâtiment A", description: "" } }).status).toBe("confirmed");
    expect(scopeFor(db, sud, mB.userId!, "agency_manager").agencyIds).toEqual([b]);
  });
});
