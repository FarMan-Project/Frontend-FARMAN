import type { Lang } from "@/lib/domain/types";

export type Messages = { [key: string]: string | Messages };

/** Defines a bilingual message bundle; `en` must have exactly the shape of `fr`. */
export function defineMessages<T extends Messages>(fr: T, en: Shape<T>): Record<Lang, T> {
  return { fr, en: en as T };
}

export type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

export type Vars = Record<string, string | number>;

export function interpolate(s: string, vars?: Vars): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}
