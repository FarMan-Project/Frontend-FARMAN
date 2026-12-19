"use client";

import { useMemo } from "react";
import type { DB } from "@/lib/domain/types";
import { useDb } from "@/lib/mock/db";
import { scopeAgencyIds } from "@/lib/mock/server";
import { pensOf } from "@/lib/domain/spaces";
import { useSession } from "@/lib/session";

const MONEY_KEYS = new Set(["valuedCost", "salesTotal", "valuedAmount", "purchaseCost", "unitCost", "cmp", "total", "unitPrice", "cmpAfter", "monthlyCost"]);

const isPlainObject = (v: unknown): v is Record<string, unknown> => {
  if (!v || typeof v !== "object") return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};

/** R4: agency managers never receive monetary fields, at any depth of the selected data. */
export function stripAmounts<T>(v: T): T {
  if (Array.isArray(v)) return v.map(stripAmounts) as T;
  if (isPlainObject(v)) {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) if (!MONEY_KEYS.has(k)) out[k] = stripAmounts(val);
    return out as T;
  }
  return v;
}

export interface Scope {
  organizationId: string;
  userId: string;
  role: "business_owner" | "agency_manager";
  /** Agences lisibles : toutes celles de l'organisation (business owner), celles qu'il dirige (responsable). */
  agencyIds: string[];
  /** Enclos de ces agences. */
  penIds: string[];
}

/** Périmètre R1 (3.3), sans React : ce que le serveur simulé et les écrans laissent lire. */
export function scopeFor(db: DB, organizationId: string, userId: string, role: Scope["role"]): Scope {
  const agencyIds =
    role === "business_owner" ? db.agencies.filter((a) => a.organizationId === organizationId).map((a) => a.id) : scopeAgencyIds(db, userId, organizationId);
  const penIds = pensOf(db, organizationId)
    .filter((p) => agencyIds.includes(p.agencyId))
    .map((p) => p.id);
  return { organizationId, userId, role, agencyIds, penIds };
}

/** Sélecteur limité au périmètre (R1) ; un responsable ne reçoit jamais de montant (R4). */
export function useScopedData<T>(selector: (db: DB, scope: Scope) => T, deps: unknown[] = []): T | undefined {
  const { ctx, role } = useSession();
  return useDb(
    (db) => {
      if (!ctx.organizationId || !ctx.userId || (role !== "business_owner" && role !== "agency_manager")) return undefined;
      const out = selector(db, scopeFor(db, ctx.organizationId, ctx.userId, role));
      return role === "agency_manager" ? stripAmounts(out) : out;
    },
    [ctx.organizationId, ctx.userId, role, ...deps],
  );
}

export function useCanSeeAmounts() {
  const { role } = useSession();
  return useMemo(() => role === "business_owner", [role]);
}
