import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every bundle is built with defineMessages(fr, en). The type system already checks
// the key sets; this test also catches empty strings and mismatched {placeholders}.
const dir = path.resolve(__dirname, "../src/lib/i18n/messages");
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));

type Tree = string | Tree[] | { [k: string]: Tree };
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

function compare(fr: Tree, en: Tree, at: string, errors: string[]) {
  if (typeof fr === "string" || typeof en === "string") {
    if (typeof fr !== "string" || typeof en !== "string") return void errors.push(`${at}: type differs`);
    if (!fr.trim() || !en.trim()) errors.push(`${at}: empty string`);
    if (placeholders(fr).join() !== placeholders(en).join()) errors.push(`${at}: placeholders ${placeholders(fr)} ≠ ${placeholders(en)}`);
    return;
  }
  if (Array.isArray(fr) || Array.isArray(en)) {
    if (!Array.isArray(fr) || !Array.isArray(en) || fr.length !== en.length) return void errors.push(`${at}: array length differs`);
    fr.forEach((x, i) => compare(x, en[i], `${at}[${i}]`, errors));
    return;
  }
  const keys = new Set([...Object.keys(fr), ...Object.keys(en)]);
  for (const k of keys) {
    if (!(k in fr)) errors.push(`${at}.${k}: missing in FR`);
    else if (!(k in en)) errors.push(`${at}.${k}: missing in EN`);
    else compare(fr[k], en[k], `${at}.${k}`, errors);
  }
}

describe("FR/EN dictionaries", () => {
  it("finds the message bundles", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files)("%s has the same keys, no empty text and the same placeholders", async (file) => {
    const mod = (await import(path.join(dir, file))) as Record<string, { fr: Tree; en: Tree }>;
    const bundles = Object.entries(mod).filter(([, v]) => v && typeof v === "object" && "fr" in v && "en" in v);
    expect(bundles.length).toBeGreaterThan(0);
    const errors: string[] = [];
    for (const [name, b] of bundles) compare(b.fr, b.en, name, errors);
    expect(errors).toEqual([]);
  });
});

// v2 vocabulary (phase 1): the tenant is an Organization, the field role is the agency
// manager. Seed names such as « Ferme Nord » are data, not vocabulary. "Fermer"
// (close) and "farming" never match because \b stops on the following letter.
const strings = (t: Tree): string[] =>
  typeof t === "string" ? [t] : Array.isArray(t) ? t.flatMap(strings) : Object.values(t).flatMap(strings);

const FORBIDDEN: Record<"fr" | "en", RegExp[]> = {
  fr: [/\bfermes?\b(?! (?:Nord|Sud)\b)/i, /\bsuperviseurs?\b/i],
  en: [/\bfarms?\b(?! (?:Nord|Sud)\b)/i, /\bsupervisors?\b(?!: Prof)/i],
};

describe("v2 vocabulary", () => {
  it.each(files)("%s no longer says farm or supervisor", async (file) => {
    const mod = (await import(path.join(dir, file))) as Record<string, { fr: Tree; en: Tree }>;
    const hits: string[] = [];
    for (const [name, b] of Object.entries(mod)) {
      if (!b || typeof b !== "object" || !("fr" in b)) continue;
      for (const lang of ["fr", "en"] as const)
        for (const s of strings(b[lang])) if (FORBIDDEN[lang].some((re) => re.test(s))) hits.push(`${name}.${lang}: ${s}`);
    }
    expect(hits).toEqual([]);
  });
});
