// Profils d'élevage (FarMan, /farman-api/breeding-profiles) : le business owner les adapte (4a.6).
// Chaque modification crée une nouvelle version ; ce que des lots ont déjà utilisé ne se supprime pas.
import type { BreedingProfile, ProfileDefinition, ProfileMeasure } from "@/lib/domain/profiles";
import { BUILT_IN_KINDS, definitionOf } from "@/lib/domain/profiles";
import type { DB } from "@/lib/domain/types";
import type { ProfilePayload } from "../commands";
import { uid } from "../util";
import { Refusal, audit, defineHandlers, refuse, type Ctx } from "../core";

/** Profil de l'organisation appelante ; `enabled` exige qu'il soit proposé aux lots. */
export function requireProfile(db: DB, ctx: Ctx, id: string | undefined, opts: { enabled?: boolean } = {}): BreedingProfile {
  const p = db.profiles.find((x) => x.id === id && x.organizationId === ctx.organizationId);
  if (!p) refuse("invalid_profile");
  if (opts.enabled && !p!.enabled) refuse("profile_disabled");
  return p!;
}

const filled = (s: string | undefined) => !!s && s.trim().length > 0;

function checkMeasures(db: DB, profile: BreedingProfile, next: ProfileMeasure[]) {
  const codes = new Set<string>();
  for (const m of next) {
    if (!filled(m.code) || codes.has(m.code)) refuse("duplicate_code");
    codes.add(m.code);
    if (!filled(m.label?.fr)) refuse("name_required");
    if (m.min !== undefined && m.max !== undefined && m.min > m.max) refuse("invalid_range");
    const before = profile.measures.find((x) => x.code === m.code);
    // Une mesure existante garde sa nature ; une nouvelle mesure est une valeur libre avec son unité.
    if (before && before.kind !== m.kind) refuse("profile_item_in_use");
    if (!before && m.kind !== "number") refuse("invalid_measure");
    if (m.kind === "number" && !filled(m.unit)) refuse("unit_required");
  }
  for (const m of profile.measures) {
    if (codes.has(m.code)) continue;
    const used = db.journal.some((j) => j.organizationId === profile.organizationId && (j.measureCode ?? j.type) === m.code && db.batches.some((b) => b.id === j.batchId && b.profileId === profile.id));
    // Mesure intégrée ou déjà saisie : on peut la désactiver, pas la supprimer.
    if (BUILT_IN_KINDS.includes(m.kind) || used) refuse("profile_item_in_use");
  }
}

function saveProfile(db: DB, ctx: Ctx, p: ProfilePayload) {
  const profile = requireProfile(db, ctx, p.profileId);
  if (profile.version !== p.version) throw new Refusal("version_conflict", "conflict", profile.version);

  if (p.enabled === false && profile.enabled) {
    const active = db.batches.some((b) => b.profileId === profile.id && b.state !== "closed");
    if (active) refuse("profile_in_use");
  }
  if (p.name && !filled(p.name.fr)) refuse("name_required");
  if (p.measures) checkMeasures(db, profile, p.measures);
  if (p.vocabulary && ![p.vocabulary.animals, p.vocabulary.space, p.vocabulary.batch].every((t) => filled(t.fr))) refuse("name_required");
  if (p.healthPlan && p.healthPlan.some((s) => !Number.isInteger(s.day) || s.day < 0 || !filled(s.label.fr) || !filled(s.product))) refuse("invalid_health_step");

  const before = JSON.stringify(definitionOf(profile));
  const changes: Partial<ProfileDefinition> = {};
  if (p.name) changes.name = { fr: p.name.fr.trim(), en: p.name.en.trim() };
  if (p.measures) changes.measures = p.measures.map((m) => ({ ...m, code: m.code.trim(), unit: m.unit?.trim() || undefined }));
  if (p.vocabulary) changes.vocabulary = p.vocabulary;
  if (p.healthPlan) changes.healthPlan = [...p.healthPlan].sort((a, b) => a.day - b.day);
  Object.assign(profile, changes);
  const changed = JSON.stringify(definitionOf(profile)) !== before;
  if (p.enabled !== undefined) profile.enabled = p.enabled;
  if (!changed && p.enabled === undefined) refuse("no_change");

  const at = new Date().toISOString();
  profile.updatedAt = at;
  profile.updatedBy = ctx.userId;
  if (changed) {
    profile.version++;
    db.profileHistory.push({ id: uid("prv"), profileId: profile.id, organizationId: profile.organizationId, version: profile.version, snapshot: definitionOf(profile), summary: p.summary.trim() || "Modification du profil", at, by: ctx.userId });
  }
  audit(db, ctx, "breedingProfile.save", `${profile.name.fr} v${profile.version}`);
  return { status: "confirmed" as const, entityId: profile.id };
}

export const profilesHandlers = defineHandlers({
  "breedingProfile.save": (db, ctx, _role, _op, p) => saveProfile(db, ctx, p),
});
