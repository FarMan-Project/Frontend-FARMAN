#!/usr/bin/env node
// Génère les types TypeScript du Kernel Yowyob pour les seuls groupes d'API utilisés par FarMan.
//
// Source : la spécification figée dans docs/kernel/ (voir KERNEL_SPEC ci-dessous).
// Sortie : src/lib/kernel/types.gen.ts (fichier généré, ne pas modifier à la main).
//
// Usage, depuis farman/ :  npm run kernel:types
//
// Pour suivre une nouvelle version du Kernel : déposer la nouvelle spécification dans docs/kernel/,
// mettre à jour KERNEL_SPEC, relancer le script, puis corriger ce que la compilation signale.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const here = dirname(fileURLToPath(import.meta.url));
const KERNEL_SPEC = resolve(here, "../../docs/kernel/openapi-2026-12-18.json");
const OUTPUT = resolve(here, "../src/lib/kernel/types.gen.ts");

// Groupes d'API dont FarMan reprend les formats (cf. PLAN-V2.md, phase 0).
const PATH_PREFIXES = [
  "/api/auth/",
  "/api/actors/me",
  "/api/organizations", // organisations, agences, espaces physiques, responsabilités, délégation
  "/api/employees",
  "/api/v1/payroll/employees", // personnel sans compte (phase 3, D5)
  "/api/settings/agency/",
  "/api/stock/",
  "/api/product-core/products",
  "/api/product-core/units",
  "/api/product-core/catalogs",
  "/api/product-core/offerings",
  "/api/product-core/traceability",
  "/api/product-core/warehouses",
  "/api/product-core/operational-resources",
  "/api/customers",
  "/api/suppliers",
  "/api/sales/orders",
  "/api/payments/wallets",
  "/api/notifications/inbox",
  "/api/business-domains",
];

const spec = JSON.parse(readFileSync(KERNEL_SPEC, "utf8"));

const keptPaths = Object.fromEntries(Object.entries(spec.paths).filter(([path]) => PATH_PREFIXES.some((prefix) => path.startsWith(prefix))));

// Ne garder que les schémas atteints, directement ou non, depuis les chemins retenus.
const schemas = spec.components?.schemas ?? {};
const keptSchemas = {};
const pending = [];
const collectRefs = (node) => {
  if (Array.isArray(node)) return node.forEach(collectRefs);
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node)) {
    if (key === "$ref" && typeof value === "string" && value.startsWith("#/components/schemas/")) pending.push(value.slice("#/components/schemas/".length));
    else collectRefs(value);
  }
};
collectRefs(keptPaths);
while (pending.length) {
  const name = pending.pop();
  if (keptSchemas[name] || !schemas[name]) continue;
  keptSchemas[name] = schemas[name];
  collectRefs(schemas[name]);
}

const filtered = {
  openapi: spec.openapi,
  info: spec.info,
  paths: keptPaths,
  components: { schemas: keptSchemas, securitySchemes: spec.components?.securitySchemes },
};

const ast = await openapiTS(filtered);
const header = `// Fichier généré par scripts/kernel-types.mjs : ne pas modifier à la main.
// Source : docs/kernel/${KERNEL_SPEC.split("/").pop()} (${spec.info?.title} ${spec.info?.version}).
// ${Object.keys(keptPaths).length} chemins et ${Object.keys(keptSchemas).length} schémas retenus sur ${Object.keys(spec.paths).length} chemins.

`;
writeFileSync(OUTPUT, header + astToString(ast));
console.log(`types.gen.ts : ${Object.keys(keptPaths).length} chemins, ${Object.keys(keptSchemas).length} schémas.`);
