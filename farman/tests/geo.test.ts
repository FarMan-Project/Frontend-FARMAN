import { describe, expect, it } from "vitest";
import { DEFAULT_ACTIVITY_TYPES } from "@/lib/domain/activityTypes";
import { CITIES, REGIONS, citiesOfRegion, findCity } from "@/lib/geo/localities";
import { CITY_RADIUS_KM, distanceKm, localityLabel, nearestLocality } from "@/lib/geo/nearest";

const place = (lat: number, lng: number) => {
  const found = nearestLocality({ lat, lng });
  return found && localityLabel(found, "fr");
};

describe("distance à vol d'oiseau", () => {
  it("Yaoundé – Douala fait environ 200 km", () => {
    const d = distanceKm(findCity("yaounde")!, findCity("douala")!);
    expect(d).toBeGreaterThan(195);
    expect(d).toBeLessThan(210);
  });

  it("est nulle pour un même point et symétrique", () => {
    const a = { lat: 5.45, lng: 10.05 };
    const b = { lat: 4.15, lng: 9.24 };
    expect(distanceKm(a, a)).toBe(0);
    expect(distanceKm(a, b)).toBeCloseTo(distanceKm(b, a), 9);
  });
});

describe("nearestLocality : nommer la position du visiteur", () => {
  it("descend au quartier à Yaoundé", () => {
    expect(place(3.894, 11.512)).toBe("Yaoundé, Bastos");
  });

  it("descend au quartier à Douala", () => {
    expect(place(4.048, 9.699)).toBe("Douala, Akwa");
  });

  it("s'arrête à la ville ailleurs", () => {
    expect(place(5.44, 10.07)).toBe("Dschang");
    expect(place(5.478, 10.42)).toBe("Bafoussam");
  });

  it("dit « près de » hors de toute ville", () => {
    const found = nearestLocality({ lat: 3.95, lng: 12.8 });
    expect(found?.approximate).toBe(true);
    expect(localityLabel(found!, "fr")).toBe("près de Abong-Mbang");
    expect(localityLabel(found!, "en")).toBe("near Abong-Mbang");
  });

  it("renvoie null hors du territoire couvert", () => {
    expect(nearestLocality({ lat: 48.8566, lng: 2.3522 })).toBeNull();
  });

  it("donne la région de la ville trouvée", () => {
    expect(nearestLocality({ lat: 4.153, lng: 9.241 })?.region.name.fr).toBe("Sud-Ouest");
  });
});

describe("référentiels", () => {
  it("couvre les 10 régions, chacune avec son chef-lieu", () => {
    expect(REGIONS).toHaveLength(10);
    for (const r of REGIONS) {
      expect(findCity(r.capitalId)?.regionCode, r.code).toBe(r.code);
      expect(citiesOfRegion(r.code).length, r.code).toBeGreaterThanOrEqual(3);
    }
  });

  it("n'a que Yaoundé et Douala avec des quartiers (D19)", () => {
    expect(CITIES.filter((c) => c.districts).map((c) => c.id).sort()).toEqual(["douala", "yaounde"]);
  });

  it("a des identifiants uniques et des coordonnées dans le Cameroun", () => {
    const ids = CITIES.flatMap((c) => [c.id, ...(c.districts ?? []).map((q) => `${c.id}/${q.id}`)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CITIES) {
      expect(c.lat, c.id).toBeGreaterThan(1.6);
      expect(c.lat, c.id).toBeLessThan(13.1);
      expect(c.lng, c.id).toBeGreaterThan(8.4);
      expect(c.lng, c.id).toBeLessThan(16.2);
    }
  });

  it("chaque quartier est dans le rayon de sa ville, donc peut être affiché", () => {
    for (const c of CITIES) for (const q of c.districts ?? []) expect(distanceKm(c, q), `${c.id}/${q.id}`).toBeLessThan(CITY_RADIUS_KM);
  });

  it("propose les six types d'activité décidés (D14), avec des codes uniques", () => {
    expect(DEFAULT_ACTIVITY_TYPES.map((t) => t.code)).toEqual(["POULTRY_BROILER", "POULTRY_LAYER", "PIG", "CATTLE", "FISH", "MIXED"]);
    for (const t of DEFAULT_ACTIVITY_TYPES) expect(t.nameEn.length).toBeGreaterThan(0);
  });
});
