import type { Batch, ISODate, JournalEntry } from "./types";
import type { ProfileDefinition, Text } from "./profiles";
import { ageInDays } from "./rules";

// Indicateurs du lot. Chaque fonction rend null quand les données manquent (R6 → affiché N/A).
// Les fonctions pures ci-dessous servent de briques au registre INDICATORS, en bas du fichier.

export function mortalityRate(batch: Batch, journal: JournalEntry[]): number | null {
  if (batch.initialCount <= 0) return null;
  const dead = journal.filter((j) => j.batchId === batch.id && j.type === "mortality").reduce((s, j) => s + (j.mortality ?? 0), 0);
  return (dead / batch.initialCount) * 100;
}

/** Laying rate for a date: eggs collected / hens present. */
export function layingRate(eggs: number | null, hens: number): number | null {
  if (eggs === null || hens <= 0) return null;
  return (eggs / hens) * 100;
}

export function eggsOn(batchIds: string[], journal: JournalEntry[], date: string): number | null {
  const entries = journal.filter((j) => j.type === "eggs" && j.activityDate === date && batchIds.includes(j.batchId));
  if (entries.length === 0) return null;
  return entries.reduce((s, j) => s + (j.eggsTotal ?? 0), 0);
}

/** Ration in g/bird/day for a date. */
export function rationPerBird(batch: Batch, journal: JournalEntry[], date: string): number | null {
  const feed = journal.filter((j) => j.batchId === batch.id && j.type === "feed" && j.activityDate === date);
  if (feed.length === 0 || batch.currentCount <= 0) return null;
  const kg = feed.reduce((s, j) => s + (j.feedKg ?? 0), 0);
  return (kg * 1000) / batch.currentCount;
}

export function meanWeightG(entry: JournalEntry): number | null {
  if (!entry.sampleSize || !entry.sampleWeightKg) return null;
  return (entry.sampleWeightKg * 1000) / entry.sampleSize;
}

export function latestWeightG(batchId: string, journal: JournalEntry[]): number | null {
  const w = journal
    .filter((j) => j.batchId === batchId && j.type === "weighing")
    .sort((a, b) => b.activityDate.localeCompare(a.activityDate))[0];
  return w ? meanWeightG(w) : null;
}

/** Indice de consommation : aliment consommé (kg) / poids vif produit (kg), depuis le poids d'entrée du profil. */
export function feedConversion(batch: Batch, journal: JournalEntry[], entryWeightG = 40): number | null {
  const w = latestWeightG(batch.id, journal);
  if (w === null) return null;
  const feedKg = journal.filter((j) => j.batchId === batch.id && j.type === "feed").reduce((s, j) => s + (j.feedKg ?? 0), 0);
  const produced = (w / 1000) * batch.currentCount - (entryWeightG / 1000) * batch.initialCount;
  if (produced <= 0 || feedKg <= 0) return null;
  return feedKg / produced;
}

export function weightSeries(batchId: string, journal: JournalEntry[]) {
  return journal
    .filter((j) => j.batchId === batchId && j.type === "weighing")
    .sort((a, b) => a.activityDate.localeCompare(b.activityDate))
    .map((j) => ({ date: j.activityDate, value: meanWeightG(j) }));
}

export function pct(n: number | null, digits = 1): string | null {
  return n === null ? null : n.toFixed(digits);
}

/**
 * Gain moyen quotidien (g/jour) entre les deux dernières pesées ; avec une seule pesée,
 * depuis le poids d'entrée du profil à la date de naissance.
 */
export function dailyGainG(batch: Batch, journal: JournalEntry[], entryWeightG: number): number | null {
  const points = weightSeries(batch.id, journal).filter((p): p is { date: string; value: number } => p.value !== null);
  const last = points.at(-1);
  if (!last) return null;
  const prev = points.length > 1 ? points.at(-2)! : { date: batch.hatchDate, value: entryWeightG };
  const days = ageInDays(prev.date, last.date);
  if (days <= 0) return null;
  return (last.value - prev.value) / days;
}

export interface IndicatorInput {
  batch: Batch;
  journal: JournalEntry[];
  profile: Pick<ProfileDefinition, "indicators" | "entryWeightG">;
  /** Jour de calcul des indicateurs journaliers (ration, ponte). */
  date: ISODate;
}

export interface Indicator {
  code: string;
  label: Text;
  unit: string;
  formula: Text;
  source: Text;
  digits: number;
  compute: (input: IndicatorInput) => number | null;
}

const T = (fr: string, en: string): Text => ({ fr, en });

/**
 * Registre des indicateurs (4a.4). Un profil liste les codes qu'il suit ; un indicateur absent
 * du profil, ou sans données, vaut null et s'affiche N/A (R6).
 */
export const INDICATORS: readonly Indicator[] = [
  {
    code: "mortality",
    label: T("Mortalité cumulée", "Cumulative mortality"),
    unit: "%",
    formula: T("Morts saisis depuis l’installation ÷ effectif initial × 100", "Deaths recorded since installation ÷ initial headcount × 100"),
    source: T("Journal : saisies de mortalité", "Journal: mortality entries"),
    digits: 2,
    compute: ({ batch, journal }) => mortalityRate(batch, journal),
  },
  {
    code: "laying_rate",
    label: T("Taux de ponte", "Laying rate"),
    unit: "%",
    formula: T("Œufs collectés le jour ÷ effectif présent × 100", "Eggs collected that day ÷ headcount present × 100"),
    source: T("Journal : collectes d’œufs du jour", "Journal: that day’s egg collections"),
    digits: 1,
    compute: ({ batch, journal, date }) => layingRate(eggsOn([batch.id], journal, date), batch.currentCount),
  },
  {
    code: "ration",
    label: T("Ration", "Ration"),
    unit: "g/sujet/j",
    formula: T("Aliment distribué le jour (kg) × 1000 ÷ effectif présent", "Feed distributed that day (kg) × 1000 ÷ headcount present"),
    source: T("Journal : distributions d’aliment du jour", "Journal: that day’s feed entries"),
    digits: 0,
    compute: ({ batch, journal, date }) => rationPerBird(batch, journal, date),
  },
  {
    code: "mean_weight",
    label: T("Poids moyen", "Mean weight"),
    unit: "g",
    formula: T("Poids de l’échantillon (kg) × 1000 ÷ taille de l’échantillon, à la dernière pesée", "Sample weight (kg) × 1000 ÷ sample size, at the latest weighing"),
    source: T("Journal : dernière pesée", "Journal: latest weighing"),
    digits: 0,
    compute: ({ batch, journal }) => latestWeightG(batch.id, journal),
  },
  {
    code: "fcr",
    label: T("Indice de consommation", "Feed conversion ratio"),
    unit: "kg/kg",
    formula: T("Aliment cumulé (kg) ÷ (poids moyen × effectif − poids d’entrée × effectif initial)", "Cumulative feed (kg) ÷ (mean weight × headcount − entry weight × initial headcount)"),
    source: T("Journal : aliment et dernière pesée ; poids d’entrée du profil", "Journal: feed and latest weighing; profile entry weight"),
    digits: 2,
    compute: ({ batch, journal, profile }) => feedConversion(batch, journal, profile.entryWeightG),
  },
  {
    code: "adg",
    label: T("Gain moyen quotidien", "Average daily gain"),
    unit: "g/j",
    formula: T("(Poids moyen à la dernière pesée − poids à la pesée précédente) ÷ jours écoulés", "(Mean weight at latest weighing − weight at previous weighing) ÷ days elapsed"),
    source: T("Journal : deux dernières pesées, ou poids d’entrée du profil", "Journal: two latest weighings, or profile entry weight"),
    digits: 0,
    compute: ({ batch, journal, profile }) => dailyGainG(batch, journal, profile.entryWeightG),
  },
];

export const indicatorByCode = (code: string) => INDICATORS.find((i) => i.code === code);

/** Indicateurs suivis par un profil, dans l'ordre du profil. */
export const indicatorsFor = (profile: Pick<ProfileDefinition, "indicators">) =>
  profile.indicators.map(indicatorByCode).filter((i): i is Indicator => !!i);

/** Valeur d'un indicateur pour un lot ; null s'il n'est pas suivi par le profil ou si les données manquent. */
export function indicator(code: string, input: IndicatorInput): number | null {
  if (!input.profile.indicators.includes(code)) return null;
  return indicatorByCode(code)?.compute(input) ?? null;
}
