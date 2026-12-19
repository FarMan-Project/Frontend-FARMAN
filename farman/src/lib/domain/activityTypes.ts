import type { components } from "@/lib/kernel/types.gen";

/**
 * Types d'activité d'une organisation (décision D14, PLAN-V2.md).
 *
 * Forme alignée sur les domaines d'activité du Kernel (`POST /api/business-domains`,
 * schéma CreateBusinessDomainRequest) : `code` et `name` obligatoires, `description` facultative.
 * Le Kernel ne porte qu'un libellé ; FarMan y ajoute le libellé anglais.
 *
 * Ceci est la liste par défaut. Elle sera recopiée dans les données du serveur simulé et modifiable
 * par le super-admin (phases 1 et 2) ; un type utilisé par une organisation s'archive, il ne se supprime pas.
 */
type CreateBusinessDomainRequest = components["schemas"]["CreateBusinessDomainRequest"];

export interface ActivityType extends Pick<CreateBusinessDomainRequest, "code" | "name" | "description"> {
  /** Libellé anglais (le Kernel ne porte qu'un libellé, en français pour FarMan). */
  nameEn: string;
  archived?: boolean;
}

export const DEFAULT_ACTIVITY_TYPES: readonly ActivityType[] = [
  { code: "POULTRY_BROILER", name: "Volaille de chair", nameEn: "Broiler poultry", description: "Poulets élevés pour la viande." },
  { code: "POULTRY_LAYER", name: "Poule pondeuse", nameEn: "Laying hens", description: "Poules élevées pour la production d'œufs." },
  { code: "PIG", name: "Porcin", nameEn: "Pig farming", description: "Élevage de porcs : naissage, post-sevrage, engraissement." },
  { code: "CATTLE", name: "Bovin", nameEn: "Cattle", description: "Élevage de bovins, pour la viande ou le lait." },
  { code: "FISH", name: "Pisciculture", nameEn: "Fish farming", description: "Élevage de poissons en bassins ou en cages." },
  { code: "MIXED", name: "Mixte", nameEn: "Mixed farming", description: "Plusieurs types d'élevage dans une même organisation." },
];

export const activityTypeLabel = (type: Pick<ActivityType, "name" | "nameEn">, lang: "fr" | "en") => (lang === "en" ? type.nameEn : type.name);
