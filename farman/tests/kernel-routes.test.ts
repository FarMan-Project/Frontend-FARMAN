import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COMMAND_ROUTES, type CommandRoute } from "@/lib/kernel/routes";

// Même fichier que KERNEL_SPEC dans scripts/kernel-types.mjs.
const SPEC = path.resolve(__dirname, "../../docs/kernel/openapi-2026-12-18.json");

interface SpecOperation {
  requestBody?: { content?: Record<string, { schema?: { $ref?: string } }> };
}
const spec = JSON.parse(readFileSync(SPEC, "utf8")) as { paths: Record<string, Record<string, SpecOperation>> };

const routes = Object.entries(COMMAND_ROUTES) as [string, CommandRoute][];

describe("correspondance commandes FarMan → Kernel", () => {
  it.each(routes)("%s : chaque opération Kernel existe avec ce corps", (_command, route) => {
    for (const op of route.operations) {
      if (op.target !== "kernel") continue;
      const specOp = spec.paths[op.path]?.[op.method];
      expect(specOp, `${op.method.toUpperCase()} ${op.path}`).toBeDefined();
      if (op.body) {
        const refs = Object.values(specOp!.requestBody?.content ?? {}).map((c) => c.schema?.$ref);
        expect(refs).toContain(`#/components/schemas/${op.body}`);
      }
    }
  });

  it("une couverture partielle dit toujours ce qui manque", () => {
    for (const [command, route] of routes) {
      if (route.coverage === "partial") expect(route.gap.length, command).toBeGreaterThan(20);
    }
  });

  it("ce qui relève de FarMan est simulé sous /farman-api", () => {
    for (const [command, route] of routes) {
      for (const op of route.operations) if (op.target === "farman") expect(op.path.startsWith("/farman-api/"), command).toBe(true);
    }
  });

  it("une commande à plusieurs opérations précise quand chacune s'applique", () => {
    for (const [command, route] of routes) {
      if (route.operations.length > 1) for (const op of route.operations) expect(op.when, command).toBeTruthy();
    }
  });
});
