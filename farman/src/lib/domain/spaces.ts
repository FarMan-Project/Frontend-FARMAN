import type { DB, Pen, PhysicalSpace, SpaceGroup } from "./types";

/**
 * Lecture de l'arbre des espaces physiques (PLAN-V2.md, 3.4).
 * Les lots vivent dans les enclos (feuilles) ; les regroupements structurent l'arbre et portent le profil d'élevage.
 */
export const isPen = (s: PhysicalSpace | undefined): s is Pen => s?.spaceType === "pen";
export const isGroup = (s: PhysicalSpace | undefined): s is SpaceGroup => !!s && s.spaceType !== "pen";

export const pensOf = (db: Pick<DB, "spaces">, organizationId?: string): Pen[] =>
  db.spaces.filter((s): s is Pen => isPen(s) && (!organizationId || s.organizationId === organizationId));

export const groupsOf = (db: Pick<DB, "spaces">, organizationId?: string): SpaceGroup[] =>
  db.spaces.filter((s): s is SpaceGroup => isGroup(s) && (!organizationId || s.organizationId === organizationId));

export const findPen = (db: Pick<DB, "spaces">, id: string | undefined) => {
  const s = id ? db.spaces.find((x) => x.id === id) : undefined;
  return isPen(s) ? s : undefined;
};

export const findSpace = (db: Pick<DB, "spaces">, id: string | undefined) => (id ? db.spaces.find((x) => x.id === id) : undefined);

/** Ancêtres d'un espace, du parent direct jusqu'à la racine. */
export function ancestorsOf(db: Pick<DB, "spaces">, space: PhysicalSpace): PhysicalSpace[] {
  const out: PhysicalSpace[] = [];
  let cur = findSpace(db, space.parentSpaceId);
  while (cur && !out.includes(cur)) {
    out.push(cur);
    cur = findSpace(db, cur.parentSpaceId);
  }
  return out;
}

/** Profil d'élevage d'un espace : le sien, sinon celui du plus proche ancêtre qui en porte un. */
export function profileIdOf(db: Pick<DB, "spaces">, space: PhysicalSpace): string | undefined {
  return space.profileId ?? ancestorsOf(db, space).find((a) => a.profileId)?.profileId;
}

/** Regroupement le plus proche (la « ligne » d'un enclos, pour les fils d'Ariane et les tris). */
export const parentGroupOf = (db: Pick<DB, "spaces">, space: PhysicalSpace) => ancestorsOf(db, space).find(isGroup);

/** Chemin lisible : « Bâtiment A › Ligne Ponte A › A1 ». */
export const pathOf = (db: Pick<DB, "spaces">, space: PhysicalSpace) => [...ancestorsOf(db, space).reverse(), space].map((s) => s.name).join(" › ");

export const childrenOf = (db: Pick<DB, "spaces">, parentId: string | undefined, agencyId?: string) =>
  db.spaces.filter((s) => (s.parentSpaceId ?? undefined) === parentId && (!agencyId || s.agencyId === agencyId));

/** Tous les descendants d'un espace (sans l'espace lui-même). */
export function descendantsOf(db: Pick<DB, "spaces">, id: string): PhysicalSpace[] {
  const out: PhysicalSpace[] = [];
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const c of db.spaces.filter((s) => s.parentSpaceId === cur)) {
      out.push(c);
      stack.push(c.id);
    }
  }
  return out;
}
