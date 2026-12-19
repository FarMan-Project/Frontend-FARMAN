/**
 * Référentiel des localités du Cameroun (décisions D14 et D19, PLAN-V2.md).
 *
 * - les 10 régions, avec leur code ISO 3166-2 ;
 * - leurs villes principales (chef-lieu en premier) ;
 * - les quartiers de Yaoundé et de Douala, seules villes où l'indicateur « Vous êtes actuellement à … »
 *   descend au quartier.
 *
 * Coordonnées en degrés décimaux (WGS 84). Celles des villes sont celles de leur centre ; celles des quartiers
 * sont approximatives (de l'ordre du kilomètre) et suffisent pour nommer un lieu. À vérifier et à compléter
 * au besoin : ce fichier est la seule source, aucun service de géocodage extérieur n'est appelé.
 */

export interface District {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface City {
  id: string;
  name: string;
  regionCode: RegionCode;
  lat: number;
  lng: number;
  /** Renseigné seulement pour Yaoundé et Douala (D19). */
  districts?: District[];
}

export type RegionCode = "CM-AD" | "CM-CE" | "CM-ES" | "CM-EN" | "CM-LT" | "CM-NO" | "CM-NW" | "CM-OU" | "CM-SU" | "CM-SW";

export interface Region {
  code: RegionCode;
  name: { fr: string; en: string };
  /** Identifiant de la ville chef-lieu. */
  capitalId: string;
}

export const REGIONS: readonly Region[] = [
  { code: "CM-AD", name: { fr: "Adamaoua", en: "Adamawa" }, capitalId: "ngaoundere" },
  { code: "CM-CE", name: { fr: "Centre", en: "Centre" }, capitalId: "yaounde" },
  { code: "CM-ES", name: { fr: "Est", en: "East" }, capitalId: "bertoua" },
  { code: "CM-EN", name: { fr: "Extrême-Nord", en: "Far North" }, capitalId: "maroua" },
  { code: "CM-LT", name: { fr: "Littoral", en: "Littoral" }, capitalId: "douala" },
  { code: "CM-NO", name: { fr: "Nord", en: "North" }, capitalId: "garoua" },
  { code: "CM-NW", name: { fr: "Nord-Ouest", en: "North-West" }, capitalId: "bamenda" },
  { code: "CM-OU", name: { fr: "Ouest", en: "West" }, capitalId: "bafoussam" },
  { code: "CM-SU", name: { fr: "Sud", en: "South" }, capitalId: "ebolowa" },
  { code: "CM-SW", name: { fr: "Sud-Ouest", en: "South-West" }, capitalId: "buea" },
];

const YAOUNDE_DISTRICTS: District[] = [
  { id: "bastos", name: "Bastos", lat: 3.8925, lng: 11.51 },
  { id: "centre-administratif", name: "Centre administratif", lat: 3.8667, lng: 11.5167 },
  { id: "tsinga", name: "Tsinga", lat: 3.88, lng: 11.505 },
  { id: "nlongkak", name: "Nlongkak", lat: 3.88, lng: 11.52 },
  { id: "mokolo", name: "Mokolo", lat: 3.87, lng: 11.5 },
  { id: "obili", name: "Obili", lat: 3.855, lng: 11.495 },
  { id: "mvog-mbi", name: "Mvog-Mbi", lat: 3.851, lng: 11.516 },
  { id: "essos", name: "Essos", lat: 3.8725, lng: 11.54 },
  { id: "mimboman", name: "Mimboman", lat: 3.865, lng: 11.56 },
  { id: "ngousso", name: "Ngousso", lat: 3.89, lng: 11.55 },
  { id: "emana", name: "Emana", lat: 3.91, lng: 11.515 },
  { id: "etoudi", name: "Etoudi", lat: 3.905, lng: 11.525 },
  { id: "olembe", name: "Olembe", lat: 3.935, lng: 11.53 },
  { id: "nkolbisson", name: "Nkolbisson", lat: 3.873, lng: 11.445 },
  { id: "biyem-assi", name: "Biyem-Assi", lat: 3.835, lng: 11.485 },
  { id: "mendong", name: "Mendong", lat: 3.827, lng: 11.472 },
  { id: "efoulan", name: "Efoulan", lat: 3.835, lng: 11.505 },
  { id: "nsimeyong", name: "Nsimeyong", lat: 3.825, lng: 11.5 },
  { id: "mvan", name: "Mvan", lat: 3.815, lng: 11.523 },
  { id: "ekounou", name: "Ekounou", lat: 3.825, lng: 11.545 },
  { id: "odza", name: "Odza", lat: 3.8, lng: 11.545 },
  { id: "ahala", name: "Ahala", lat: 3.78, lng: 11.495 },
];

const DOUALA_DISTRICTS: District[] = [
  { id: "bonanjo", name: "Bonanjo", lat: 4.04, lng: 9.69 },
  { id: "akwa", name: "Akwa", lat: 4.047, lng: 9.698 },
  { id: "bonapriso", name: "Bonapriso", lat: 4.03, lng: 9.695 },
  { id: "bali", name: "Bali", lat: 4.038, lng: 9.703 },
  { id: "deido", name: "Deïdo", lat: 4.06, lng: 9.705 },
  { id: "new-bell", name: "New Bell", lat: 4.03, lng: 9.71 },
  { id: "bepanda", name: "Bépanda", lat: 4.055, lng: 9.725 },
  { id: "ndokoti", name: "Ndokoti", lat: 4.045, lng: 9.74 },
  { id: "cite-des-palmiers", name: "Cité des Palmiers", lat: 4.06, lng: 9.74 },
  { id: "bonamoussadi", name: "Bonamoussadi", lat: 4.085, lng: 9.74 },
  { id: "makepe", name: "Makepe", lat: 4.07, lng: 9.755 },
  { id: "ndogbong", name: "Ndogbong", lat: 4.055, lng: 9.755 },
  { id: "logpom", name: "Logpom", lat: 4.077, lng: 9.758 },
  { id: "kotto", name: "Kotto", lat: 4.083, lng: 9.772 },
  { id: "village", name: "Village", lat: 4.03, lng: 9.75 },
  { id: "logbaba", name: "Logbaba", lat: 4.04, lng: 9.776 },
  { id: "yassa", name: "Yassa", lat: 4.01, lng: 9.8 },
  { id: "japoma", name: "Japoma", lat: 3.99, lng: 9.81 },
  { id: "bonaberi", name: "Bonabéri", lat: 4.07, lng: 9.66 },
];

export const CITIES: readonly City[] = [
  // Adamaoua
  { id: "ngaoundere", name: "Ngaoundéré", regionCode: "CM-AD", lat: 7.3167, lng: 13.5833 },
  { id: "meiganga", name: "Meiganga", regionCode: "CM-AD", lat: 6.5167, lng: 14.3 },
  { id: "tibati", name: "Tibati", regionCode: "CM-AD", lat: 6.4667, lng: 12.6333 },
  { id: "banyo", name: "Banyo", regionCode: "CM-AD", lat: 6.75, lng: 11.8167 },
  // Centre
  { id: "yaounde", name: "Yaoundé", regionCode: "CM-CE", lat: 3.8667, lng: 11.5167, districts: YAOUNDE_DISTRICTS },
  { id: "mbalmayo", name: "Mbalmayo", regionCode: "CM-CE", lat: 3.5167, lng: 11.5 },
  { id: "obala", name: "Obala", regionCode: "CM-CE", lat: 4.1667, lng: 11.5333 },
  { id: "soa", name: "Soa", regionCode: "CM-CE", lat: 3.98, lng: 11.59 },
  { id: "mfou", name: "Mfou", regionCode: "CM-CE", lat: 3.73, lng: 11.63 },
  { id: "bafia", name: "Bafia", regionCode: "CM-CE", lat: 4.75, lng: 11.2333 },
  { id: "akonolinga", name: "Akonolinga", regionCode: "CM-CE", lat: 3.7667, lng: 12.25 },
  { id: "mbandjock", name: "Mbandjock", regionCode: "CM-CE", lat: 4.45, lng: 11.9 },
  { id: "nanga-eboko", name: "Nanga-Eboko", regionCode: "CM-CE", lat: 4.6833, lng: 12.3667 },
  // Est
  { id: "bertoua", name: "Bertoua", regionCode: "CM-ES", lat: 4.5833, lng: 13.6833 },
  { id: "batouri", name: "Batouri", regionCode: "CM-ES", lat: 4.4333, lng: 14.3667 },
  { id: "abong-mbang", name: "Abong-Mbang", regionCode: "CM-ES", lat: 3.9833, lng: 13.1833 },
  { id: "belabo", name: "Bélabo", regionCode: "CM-ES", lat: 4.9333, lng: 13.3 },
  { id: "yokadouma", name: "Yokadouma", regionCode: "CM-ES", lat: 3.5167, lng: 15.05 },
  // Extrême-Nord
  { id: "maroua", name: "Maroua", regionCode: "CM-EN", lat: 10.5956, lng: 14.3247 },
  { id: "kousseri", name: "Kousséri", regionCode: "CM-EN", lat: 12.0769, lng: 15.0306 },
  { id: "mokolo-en", name: "Mokolo", regionCode: "CM-EN", lat: 10.7333, lng: 13.8 },
  { id: "yagoua", name: "Yagoua", regionCode: "CM-EN", lat: 10.3333, lng: 15.2333 },
  { id: "kaele", name: "Kaélé", regionCode: "CM-EN", lat: 10.1, lng: 14.45 },
  { id: "mora", name: "Mora", regionCode: "CM-EN", lat: 11.05, lng: 14.15 },
  // Littoral
  { id: "douala", name: "Douala", regionCode: "CM-LT", lat: 4.05, lng: 9.7, districts: DOUALA_DISTRICTS },
  { id: "nkongsamba", name: "Nkongsamba", regionCode: "CM-LT", lat: 4.9547, lng: 9.9404 },
  { id: "edea", name: "Édéa", regionCode: "CM-LT", lat: 3.8, lng: 10.1333 },
  { id: "loum", name: "Loum", regionCode: "CM-LT", lat: 4.7167, lng: 9.7333 },
  { id: "mbanga", name: "Mbanga", regionCode: "CM-LT", lat: 4.5, lng: 9.5667 },
  // Nord
  { id: "garoua", name: "Garoua", regionCode: "CM-NO", lat: 9.3, lng: 13.4 },
  { id: "guider", name: "Guider", regionCode: "CM-NO", lat: 9.9333, lng: 13.95 },
  { id: "pitoa", name: "Pitoa", regionCode: "CM-NO", lat: 9.3833, lng: 13.5333 },
  { id: "poli", name: "Poli", regionCode: "CM-NO", lat: 8.4833, lng: 13.25 },
  { id: "touboro", name: "Touboro", regionCode: "CM-NO", lat: 7.7667, lng: 15.3667 },
  // Nord-Ouest
  { id: "bamenda", name: "Bamenda", regionCode: "CM-NW", lat: 5.9597, lng: 10.146 },
  { id: "kumbo", name: "Kumbo", regionCode: "CM-NW", lat: 6.2, lng: 10.6667 },
  { id: "ndop", name: "Ndop", regionCode: "CM-NW", lat: 6.0, lng: 10.4167 },
  { id: "wum", name: "Wum", regionCode: "CM-NW", lat: 6.3833, lng: 10.0667 },
  { id: "nkambe", name: "Nkambe", regionCode: "CM-NW", lat: 6.6333, lng: 10.6667 },
  // Ouest
  { id: "bafoussam", name: "Bafoussam", regionCode: "CM-OU", lat: 5.4778, lng: 10.4176 },
  { id: "dschang", name: "Dschang", regionCode: "CM-OU", lat: 5.45, lng: 10.05 },
  { id: "mbouda", name: "Mbouda", regionCode: "CM-OU", lat: 5.6333, lng: 10.25 },
  { id: "foumban", name: "Foumban", regionCode: "CM-OU", lat: 5.7167, lng: 10.9 },
  { id: "foumbot", name: "Foumbot", regionCode: "CM-OU", lat: 5.5, lng: 10.6333 },
  { id: "bafang", name: "Bafang", regionCode: "CM-OU", lat: 5.15, lng: 10.1833 },
  { id: "bangangte", name: "Bangangté", regionCode: "CM-OU", lat: 5.15, lng: 10.5167 },
  // Sud
  { id: "ebolowa", name: "Ebolowa", regionCode: "CM-SU", lat: 2.9, lng: 11.15 },
  { id: "kribi", name: "Kribi", regionCode: "CM-SU", lat: 2.95, lng: 9.9167 },
  { id: "sangmelima", name: "Sangmélima", regionCode: "CM-SU", lat: 2.9333, lng: 11.9833 },
  { id: "ambam", name: "Ambam", regionCode: "CM-SU", lat: 2.3833, lng: 11.2833 },
  { id: "lolodorf", name: "Lolodorf", regionCode: "CM-SU", lat: 3.2333, lng: 10.7333 },
  // Sud-Ouest
  { id: "buea", name: "Buea", regionCode: "CM-SW", lat: 4.1527, lng: 9.241 },
  { id: "limbe", name: "Limbe", regionCode: "CM-SW", lat: 4.0167, lng: 9.2 },
  { id: "tiko", name: "Tiko", regionCode: "CM-SW", lat: 4.075, lng: 9.36 },
  { id: "kumba", name: "Kumba", regionCode: "CM-SW", lat: 4.6333, lng: 9.45 },
  { id: "muyuka", name: "Muyuka", regionCode: "CM-SW", lat: 4.2833, lng: 9.4167 },
  { id: "mamfe", name: "Mamfe", regionCode: "CM-SW", lat: 5.7667, lng: 9.2833 },
];

export const citiesOfRegion = (code: RegionCode) => CITIES.filter((c) => c.regionCode === code);
export const findCity = (id: string) => CITIES.find((c) => c.id === id);
export const findRegion = (code: RegionCode) => REGIONS.find((r) => r.code === code);
