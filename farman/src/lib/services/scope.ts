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

/** R4: supervisors never receive monetary fields, at any depth of the selected data. */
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
  farmId: string;
  userId: string;
  role: "owner" | "supervisor";
  penIds: string[];
}

/** Farm-scoped selector that enforces R1 (pens in scope) and R4 (no amounts) for supervisors. */
export function useFarmData<T>(selector: (db: DB, scope: Scope) => T, deps: unknown[] = []): T | undefined {
  const { ctx, role } = useSession();
  return useDb(
    (db) => {
      if (!ctx.farmId || !ctx.userId || (role !== "owner" && role !== "supervisor")) return undefined;
      const penIds = role === "owner" ? db.pens.filter((p) => p.farmId === ctx.farmId).map((p) => p.id) : scopePenIds(db, ctx.userId, ctx.farmId);
      const out = selector(db, { farmId: ctx.farmId, userId: ctx.userId, role, penIds });
      return role === "supervisor" ? stripAmounts(out) : out;
    },
    [ctx.farmId, ctx.userId, role, ...deps],
  );
}

export function useCanSeeAmounts() {
  const { role } = useSession();
  return useMemo(() => role === "owner", [role]);
}
