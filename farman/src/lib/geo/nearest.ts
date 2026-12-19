import { CITIES, findRegion, type City, type District, type Region } from "./localities";

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Distance à vol d'oiseau entre deux points, en kilomètres (formule de haversine). */
export function distanceKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Au-delà, la position est hors du territoire couvert : l'interface propose le choix manuel. */
export const MAX_COVERAGE_KM = 150;
/** Au-delà, on est « près de » la ville la plus proche, pas dedans. */
export const CITY_RADIUS_KM = 15;
/** Distance maximale pour rattacher une position à un quartier de Yaoundé ou de Douala. */
export const DISTRICT_RADIUS_KM = 3;

export interface NearestLocality {
  city: City;
  region: Region;
  /** Quartier, seulement à Yaoundé et à Douala (D19). */
  district?: District;
  /** Distance au centre de la ville, en kilomètres. */
  distanceKm: number;
  /** Vrai quand la position est hors de la ville : on affiche « près de … ». */
  approximate: boolean;
}

/**
 * Nomme une position à partir du référentiel local, sans service extérieur.
 * Renvoie `null` si la position est trop loin de toute ville connue.
 */
export function nearestLocality(point: LatLng): NearestLocality | null {
  let city: City | undefined;
  let best = Infinity;
  for (const c of CITIES) {
    const d = distanceKm(point, c);
    if (d < best) {
      best = d;
      city = c;
    }
  }
  if (!city || best > MAX_COVERAGE_KM) return null;
  const region = findRegion(city.regionCode)!;
  const approximate = best > CITY_RADIUS_KM;

  let district: District | undefined;
  if (!approximate && city.districts) {
    let bestDistrict = Infinity;
    for (const q of city.districts) {
      const d = distanceKm(point, q);
      if (d < bestDistrict) {
        bestDistrict = d;
        district = q;
      }
    }
    if (bestDistrict > DISTRICT_RADIUS_KM) district = undefined;
  }

  return { city, region, district, distanceKm: best, approximate };
}

/** Ce que l'indicateur affiche après « Vous êtes actuellement à ». Ex. : « Yaoundé, Bastos », « près de Dschang ». */
export function localityLabel(place: Pick<NearestLocality, "city" | "district" | "approximate">, lang: "fr" | "en"): string {
  if (place.approximate) return lang === "en" ? `near ${place.city.name}` : `près de ${place.city.name}`;
  return place.district ? `${place.city.name}, ${place.district.name}` : place.city.name;
}
