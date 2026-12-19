// Profils d'élevage (4a) : ce qui distingue une espèce et un mode de production.
// Le journal, les règles du cycle de vie, les indicateurs, le protocole sanitaire et une partie
// du vocabulaire se lisent dans le profil au lieu d'être codés en dur pour la volaille.
import type { BatchState, DB, ID, ISODateTime, OutputProduct } from "./types";

export interface Text {
  fr: string;
  en: string;
}

export type Species = "poultry" | "pig";
export type TrackingMode = "collective" | "individual" | "mixed";

/**
 * Nature d'une mesure du journal. Les six premières ont un traitement propre côté serveur
 * (stock d'aliment, effectif, stock de sortie, pesée) ; `number` est une valeur libre avec son unité,
 * que le business owner peut ajouter à un profil.
 */
export type MeasureKind = "feed" | "water" | "eggs" | "mortality" | "weighing" | "observation" | "number";
export const BUILT_IN_KINDS: MeasureKind[] = ["feed", "water", "eggs", "mortality", "weighing", "observation"];

export interface ProfileMeasure {
  /** Identifiant stable dans le profil ; pour une mesure intégrée, c'est sa nature. */
  code: string;
  kind: MeasureKind;
  label: Text;
  /** Unité affichée (mesure `number`). */
  unit?: string;
  min?: number;
  max?: number;
  /** États du lot où la mesure se saisit (toujours si absent). */
  states?: BatchState[];
  /** Une mesure désactivée n'est plus proposée ; son historique reste. */
  active: boolean;
}

export interface ProfileStage {
  code: string;
  name: Text;
  minAgeDays: number;
  maxAgeDays: number;
  minWeightG?: number;
  maxWeightG?: number;
}

/** Acte du protocole sanitaire, à un âge donné (les délais après un événement arrivent en 4c). */
export interface HealthStep {
  day: number;
  label: Text;
  /** Nom de l'article vétérinaire attendu dans le catalogue. */
  product: string;
}

export interface ProfileLifecycle {
  /** Le lot passe par « en production » (ponte, reproduction) avant la sortie. */
  production: boolean;
  /** Âge auquel le système propose le passage en production (jamais imposé). */
  proposeProductionAt?: number;
  /** Âge auquel le système propose la sortie. */
  proposeExitAt?: number;
}

export interface ProfileVocabulary {
  /** Animaux, au pluriel : « sujets », « porcs ». */
  animals: Text;
  /** Terme de l'espace qui héberge un lot : « enclos », « loge ». */
  space: Text;
  /** Terme du lot : « lot », « bande ». */
  batch: Text;
}

export type ProfileKey = "poultry_layer" | "poultry_broiler" | "poultry_layer_breeder" | "poultry_broiler_breeder" | "pig_farrow_finish";

export interface ProfileDefinition {
  key: ProfileKey;
  name: Text;
  species: Species;
  productionMode: Text;
  /** Unité de comptage de l'effectif. */
  countingUnit: Text;
  tracking: TrackingMode;
  stages: ProfileStage[];
  measures: ProfileMeasure[];
  /** Événements du parcours du lot ouverts à ce profil (utilisés en 4b). */
  events: string[];
  outputs: OutputProduct[];
  /** Codes du registre des indicateurs (metrics.ts). */
  indicators: string[];
  healthPlan: HealthStep[];
  vocabulary: ProfileVocabulary;
  lifecycle: ProfileLifecycle;
  /** Préfixe des codes de lot : PON-2026-004. */
  codePrefix: string;
  /** Poids moyen à l'entrée, en grammes (indice de consommation). */
  entryWeightG: number;
  /** Types d'activité (D14) qui activent ce profil à la création d'une organisation. */
  activityTypes: string[];
  /** D18 : valeurs zootechniques validées par un zootechnicien ou un vétérinaire. */
  validated: boolean;
}

export interface BreedingProfile extends ProfileDefinition {
  id: ID;
  organizationId: ID;
  version: number;
  /** Proposé à l'installation des lots et dans les formulaires. */
  enabled: boolean;
  updatedAt: ISODateTime;
  updatedBy: ID | null;
}

/** Version passée d'un profil : une modification crée une nouvelle version, l'ancienne est gardée. */
export interface ProfileVersion {
  id: ID;
  profileId: ID;
  organizationId: ID;
  version: number;
  snapshot: ProfileDefinition;
  summary: string;
  at: ISODateTime;
  by: ID | null;
}

const T = (fr: string, en: string): Text => ({ fr, en });
const m = (kind: Exclude<MeasureKind, "number">, fr: string, en: string, states?: BatchState[]): ProfileMeasure => ({ code: kind, kind, label: T(fr, en), states, active: true });
const POULTRY_VOCABULARY: ProfileVocabulary = { animals: T("sujets", "birds"), space: T("enclos", "pen"), batch: T("lot", "batch") };
const POULTRY_EVENTS = ["install", "state_change", "reclassify", "transfer", "split", "merge", "sale", "cull", "death", "theft", "loss"];

const LAYER_PLAN: HealthStep[] = [
  { day: 7, label: T("Newcastle + Bronchite (HB1)", "Newcastle + Bronchitis (HB1)"), product: "Vaccin Newcastle" },
  { day: 14, label: T("Gumboro", "Gumboro"), product: "Vaccin Gumboro" },
  { day: 21, label: T("Rappel Newcastle (La Sota)", "Newcastle booster (La Sota)"), product: "Vaccin Newcastle" },
  { day: 28, label: T("Rappel Gumboro", "Gumboro booster"), product: "Vaccin Gumboro" },
  { day: 56, label: T("Variole aviaire", "Fowl pox"), product: "Vaccin variole aviaire" },
  { day: 112, label: T("Newcastle + EDS avant ponte", "Newcastle + EDS before laying"), product: "Vaccin Newcastle" },
];
const BROILER_PLAN: HealthStep[] = LAYER_PLAN.slice(0, 4);

/** Mesures de la volaille : celles du MVP, la collecte d'œufs seulement pour les lots en production. */
const poultryMeasures = (eggs: boolean): ProfileMeasure[] => [
  m("feed", "Aliment distribué", "Feed distributed"),
  ...(eggs ? [m("eggs", "Collecte d’œufs", "Egg collection", ["in_production"])] : []),
  m("mortality", "Mortalité", "Mortality"),
  m("water", "Eau", "Water"),
  m("weighing", "Pesée", "Weighing"),
  m("observation", "Observation", "Observation"),
];

/**
 * Profils livrés à chaque organisation. Les quatre profils volaille reprennent exactement le
 * comportement du MVP (ses quatre vocations). Le profil porc porte des valeurs usuelles de la
 * littérature, marquées « à valider » (D18) tant qu'un zootechnicien ne les a pas revues.
 */
export const PROFILE_TEMPLATES: readonly ProfileDefinition[] = [
  {
    key: "poultry_layer",
    name: T("Poule pondeuse", "Laying hen"),
    species: "poultry",
    productionMode: T("Œufs de consommation", "Table eggs"),
    countingUnit: T("sujets", "birds"),
    tracking: "collective",
    stages: [
      { code: "chick", name: T("Poussin", "Chick"), minAgeDays: 0, maxAgeDays: 35, minWeightG: 40, maxWeightG: 350 },
      { code: "pullet", name: T("Poulette", "Pullet"), minAgeDays: 36, maxAgeDays: 125, minWeightG: 350, maxWeightG: 1500 },
      { code: "layer", name: T("Pondeuse", "Layer"), minAgeDays: 126, maxAgeDays: 560, minWeightG: 1500, maxWeightG: 2100 },
      { code: "culled", name: T("Réformée", "Culled"), minAgeDays: 561, maxAgeDays: 9999 },
    ],
    measures: poultryMeasures(true),
    events: POULTRY_EVENTS,
    outputs: ["eggs_standard", "eggs_downgraded", "culled_hens"],
    indicators: ["mortality", "laying_rate", "ration", "mean_weight"],
    healthPlan: LAYER_PLAN,
    vocabulary: POULTRY_VOCABULARY,
    lifecycle: { production: true, proposeProductionAt: 126 },
    codePrefix: "PON",
    entryWeightG: 40,
    activityTypes: ["POULTRY_LAYER", "MIXED"],
    validated: true,
  },
  {
    key: "poultry_broiler",
    name: T("Volaille de chair", "Broiler"),
    species: "poultry",
    productionMode: T("Viande", "Meat"),
    countingUnit: T("sujets", "birds"),
    tracking: "collective",
    stages: [
      { code: "starter", name: T("Démarrage", "Starter"), minAgeDays: 0, maxAgeDays: 14, minWeightG: 40, maxWeightG: 480 },
      { code: "grower", name: T("Croissance", "Grower"), minAgeDays: 15, maxAgeDays: 28, minWeightG: 400, maxWeightG: 1500 },
      { code: "finisher", name: T("Finition", "Finisher"), minAgeDays: 29, maxAgeDays: 70, minWeightG: 1300, maxWeightG: 3200 },
    ],
    measures: poultryMeasures(false),
    events: POULTRY_EVENTS,
    outputs: ["broilers"],
    indicators: ["mortality", "ration", "mean_weight", "fcr"],
    healthPlan: BROILER_PLAN,
    vocabulary: POULTRY_VOCABULARY,
    lifecycle: { production: false, proposeExitAt: 42 },
    codePrefix: "CHR",
    entryWeightG: 40,
    activityTypes: ["POULTRY_BROILER", "MIXED"],
    validated: true,
  },
  {
    key: "poultry_layer_breeder",
    name: T("Reproducteurs ponte", "Layer breeders"),
    species: "poultry",
    productionMode: T("Poussins de ponte", "Layer chicks"),
    countingUnit: T("sujets", "birds"),
    tracking: "collective",
    stages: [
      { code: "breeder_chick", name: T("Poussin reproducteur", "Breeder chick"), minAgeDays: 0, maxAgeDays: 140, minWeightG: 40, maxWeightG: 1500 },
      { code: "breeder", name: T("Reproductrice", "Breeder hen"), minAgeDays: 141, maxAgeDays: 9999, minWeightG: 1500, maxWeightG: 2300 },
    ],
    measures: poultryMeasures(false),
    events: POULTRY_EVENTS,
    outputs: ["chicks", "culled_hens"],
    indicators: ["mortality", "ration", "mean_weight"],
    healthPlan: LAYER_PLAN,
    vocabulary: POULTRY_VOCABULARY,
    lifecycle: { production: true, proposeProductionAt: 168 },
    codePrefix: "PSP",
    entryWeightG: 40,
    activityTypes: ["POULTRY_LAYER", "MIXED"],
    validated: true,
  },
  {
    key: "poultry_broiler_breeder",
    name: T("Reproducteurs chair", "Broiler breeders"),
    species: "poultry",
    productionMode: T("Poussins de chair", "Broiler chicks"),
    countingUnit: T("sujets", "birds"),
    tracking: "collective",
    stages: [
      { code: "breeder_chick", name: T("Poussin chair repro", "Broiler breeder chick"), minAgeDays: 0, maxAgeDays: 140 },
      { code: "breeder", name: T("Reproducteur chair", "Broiler breeder"), minAgeDays: 141, maxAgeDays: 9999 },
    ],
    measures: poultryMeasures(false),
    events: POULTRY_EVENTS,
    outputs: ["chicks", "culled_hens"],
    indicators: ["mortality", "ration", "mean_weight"],
    healthPlan: LAYER_PLAN,
    vocabulary: POULTRY_VOCABULARY,
    lifecycle: { production: true, proposeProductionAt: 168 },
    codePrefix: "PSC",
    entryWeightG: 40,
    activityTypes: ["POULTRY_BROILER", "MIXED"],
    validated: true,
  },
  {
    key: "pig_farrow_finish",
    name: T("Porc naisseur-engraisseur", "Farrow-to-finish pig"),
    species: "pig",
    productionMode: T("Naissage et engraissement", "Farrowing and fattening"),
    countingUnit: T("têtes", "head"),
    tracking: "mixed",
    stages: [
      { code: "suckling", name: T("Porcelet sous la mère", "Suckling piglet"), minAgeDays: 0, maxAgeDays: 28, minWeightG: 1200, maxWeightG: 8000 },
      { code: "nursery", name: T("Post-sevrage", "Nursery"), minAgeDays: 29, maxAgeDays: 70, minWeightG: 7000, maxWeightG: 30000 },
      { code: "grower", name: T("Croissance", "Grower"), minAgeDays: 71, maxAgeDays: 120, minWeightG: 28000, maxWeightG: 65000 },
      { code: "finisher", name: T("Finition", "Finisher"), minAgeDays: 121, maxAgeDays: 180, minWeightG: 60000, maxWeightG: 120000 },
      { code: "breeder", name: T("Reproducteur", "Breeder"), minAgeDays: 181, maxAgeDays: 9999 },
    ],
    measures: [
      m("feed", "Aliment distribué", "Feed distributed"),
      m("mortality", "Mortalité", "Mortality"),
      m("water", "Eau", "Water"),
      m("weighing", "Pesée", "Weighing"),
      m("observation", "Observation", "Observation"),
    ],
    events: ["install", "state_change", "reclassify", "transfer", "split", "merge", "farrowing", "weaning", "sale", "slaughter", "cull", "death", "theft", "loss"],
    outputs: ["fattening_pigs", "piglets", "culled_sows"],
    indicators: ["mortality", "ration", "mean_weight", "adg", "fcr"],
    healthPlan: [
      { day: 3, label: T("Fer injectable", "Iron injection"), product: "Fer injectable" },
      { day: 21, label: T("Vaccin mycoplasme", "Mycoplasma vaccine"), product: "Vaccin mycoplasme" },
      { day: 60, label: T("Vermifuge", "Dewormer"), product: "Vermifuge" },
      { day: 120, label: T("Rappel vermifuge", "Dewormer booster"), product: "Vermifuge" },
    ],
    vocabulary: { animals: T("porcs", "pigs"), space: T("loge", "pen"), batch: T("bande", "batch") },
    lifecycle: { production: false, proposeExitAt: 175 },
    codePrefix: "PRC",
    entryWeightG: 1400,
    activityTypes: ["PIG", "MIXED"],
    validated: false,
  },
];

export const templateOf = (key: ProfileKey) => PROFILE_TEMPLATES.find((t) => t.key === key)!;

/** Copie profonde d'une définition, pour qu'un profil d'organisation ne partage rien avec le modèle. */
export const cloneDefinition = (d: ProfileDefinition): ProfileDefinition => JSON.parse(JSON.stringify(d)) as ProfileDefinition;

const INSTANCE_KEYS = new Set<string>(["id", "organizationId", "version", "enabled", "updatedAt", "updatedBy"]);

/** Définition d'un profil d'organisation, sans ce qui tient à l'instance (identifiant, version, activation). */
export const definitionOf = (p: BreedingProfile): ProfileDefinition =>
  cloneDefinition(Object.fromEntries(Object.entries(p).filter(([k]) => !INSTANCE_KEYS.has(k))) as unknown as ProfileDefinition);

export const profileById = (db: Pick<DB, "profiles">, id: string | undefined) => (id ? db.profiles.find((p) => p.id === id) : undefined);

export const profileByKey = (db: Pick<DB, "profiles">, organizationId: string, key: ProfileKey) => db.profiles.find((p) => p.organizationId === organizationId && p.key === key);

/** Profils proposés dans les formulaires d'une organisation. */
export const enabledProfiles = (db: Pick<DB, "profiles">, organizationId: string) => db.profiles.filter((p) => p.organizationId === organizationId && p.enabled);

/** Mesures du journal ouvertes pour un lot dans un état donné. */
export const measuresFor = (profile: Pick<ProfileDefinition, "measures">, state: BatchState) => profile.measures.filter((x) => x.active && (!x.states || x.states.includes(state)));

/** Stades d'un profil, du plus jeune au plus âgé. */
export const stagesOf = (profile: Pick<ProfileDefinition, "stages">) => [...profile.stages].sort((a, b) => a.minAgeDays - b.minAgeDays);

export const textIn = (t: Text, lang: "fr" | "en") => t[lang] || t.fr;

/** Mesure du profil qui correspond à une saisie du journal (nature intégrée ou code d'une mesure libre). */
export const measureOf = (profile: Pick<ProfileDefinition, "measures"> | undefined, entry: { type: string; measureCode?: string }) =>
  profile?.measures.find((x) => x.code === (entry.type === "measure" ? entry.measureCode : entry.type));

/** Terme d'espace d'un profil, avec la majuscule initiale : « Enclos », « Loge ». */
export const spaceTermOf = (profile: Pick<ProfileDefinition, "vocabulary"> | undefined, lang: "fr" | "en", fallback: string) => {
  const t = profile ? textIn(profile.vocabulary.space, lang) : fallback;
  return t.charAt(0).toUpperCase() + t.slice(1);
};
