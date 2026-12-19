"use client";

import { useMemo } from "react";
import type { DB } from "@/lib/domain/types";
import { useDb } from "@/lib/mock/db";
import { scopePenIds } from "@/lib/mock/server";
import { useSession } from "@/lib/session";

const MONEY_KEYS = new Set(["valuedCost", "valuedAmount", "purchaseCost", "unitCost", "cmp", "total", "unitPrice", "cmpAfter"]);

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
  penIds: string[];
}

/** Organization-scoped selector that enforces R1 (pens in scope) and R4 (no amounts) for agency managers. */
export function useOrganizationData<T>(selector: (db: DB, scope: Scope) => T, deps: unknown[] = []): T | undefined {
  const { ctx, role } = useSession();
  return useDb(
    (db) => {
      if (!ctx.organizationId || !ctx.userId || (role !== "business_owner" && role !== "agency_manager")) return undefined;
      const penIds = role === "business_owner" ? db.pens.filter((p) => p.organizationId === ctx.organizationId).map((p) => p.id) : scopePenIds(db, ctx.userId, ctx.organizationId);
      const out = selector(db, { organizationId: ctx.organizationId, userId: ctx.userId, role, penIds });
      return role === "agency_manager" ? stripAmounts(out) : out;
    },
    [ctx.organizationId, ctx.userId, role, ...deps],
  );
}

export function useCanSeeAmounts() {
  const { role } = useSession();
  return useMemo(() => role === "business_owner", [role]);
}
