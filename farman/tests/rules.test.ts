import { describe, expect, it } from "vitest";
import { availableCapacity, batchCode, canHost, convert, eggsBalanced, nextCmp, validateReceiptCost, allowedTransitions } from "@/lib/domain/rules";
import { templateOf } from "@/lib/domain/profiles";

describe("domain rules", () => {
  it("computes the weighted average cost (PR-05 example)", () => {
    const first = nextCmp(0, 0, 50, 400);
    expect(first).toBe(400);
    expect(nextCmp(50, first, 50, 500)).toBe(450);
  });

  it("refuses a missing cost and allows an explicit donation", () => {
    expect(validateReceiptCost(null, false)).toBe("cost_required");
    expect(validateReceiptCost(0, false)).toBe("cost_required");
    expect(validateReceiptCost(0, true, "")).toBe("donation_reason_required");
    expect(validateReceiptCost(0, true, "Don ONG")).toBeNull();
  });

  it("applies the capacity invariant (PR-07 example)", () => {
    expect(availableCapacity(200, 80, 30)).toBe(90);
    expect(canHost(200, 80, 30, 100).ok).toBe(false);
    expect(canHost(200, 80, 30, 90).ok).toBe(true);
  });

  it("keeps conversions within one dimension", () => {
    const kg = { id: "1", organizationId: "f", code: "kg", label: "kg", dimension: "mass" as const, toBase: 1 };
    const sac = { ...kg, id: "2", code: "sac50", toBase: 50 };
    const u = { ...kg, id: "3", code: "u", dimension: "count" as const };
    expect(convert(2, sac, kg)).toBe(100);
    expect(() => convert(1, kg, u)).toThrow("incompatible_units");
  });

  it("checks egg classes and lifecycle by breeding profile", () => {
    expect(eggsBalanced(100, 95, 2, 3)).toBe(true);
    expect(eggsBalanced(100, 95, 2, 2)).toBe(false);
    expect(allowedTransitions(templateOf("poultry_broiler"), "installed")).toEqual(["exiting"]);
    expect(allowedTransitions(templateOf("poultry_layer"), "installed")).toEqual(["in_production"]);
    expect(allowedTransitions(templateOf("pig_farrow_finish"), "installed")).toEqual(["exiting"]);
    expect(batchCode(templateOf("poultry_layer").codePrefix, 2026, 14)).toBe("PON-2026-014");
  });
});
