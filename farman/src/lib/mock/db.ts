"use client";

import { get, set, del } from "idb-keyval";
import { useMemo, useSyncExternalStore } from "react";
import type { DB } from "@/lib/domain/types";
import { buildSeed, SCHEMA_VERSION } from "./seed";
import { evaluateAllAlerts } from "./alerts";

export const DB_VERSION = SCHEMA_VERSION;
const KEY = "farman:server:v" + DB_VERSION;

let db: DB | null = null;
let rev = 0;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
let initPromise: Promise<DB> | null = null;

function notify() {
  rev++;
  listeners.forEach((l) => l());
}

function scheduleSave() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (db) void set(KEY, db);
  }, 150);
}

export function initDb(): Promise<DB> {
  if (db) return Promise.resolve(db);
  if (!initPromise) {
    initPromise = (async () => {
      let stored: DB | undefined;
      try {
        stored = await get<DB>(KEY);
      } catch {
        stored = undefined;
      }
      db = stored && stored.version === DB_VERSION ? stored : buildSeed();
      evaluateAllAlerts(db);
      scheduleSave();
      notify();
      return db;
    })();
  }
  return initPromise;
}

export function isReady() {
  return db !== null;
}

export function getDb(): DB {
  if (!db) throw new Error("db not initialised");
  return db;
}

/** Applies a mutation to the authoritative store, then persists and notifies. */
export function mutate<T>(fn: (d: DB) => T): T {
  const d = getDb();
  const out = fn(d);
  scheduleSave();
  notify();
  return out;
}

export async function resetDb() {
  await del(KEY);
  db = buildSeed();
  evaluateAllAlerts(db);
  scheduleSave();
  notify();
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const getRev = () => rev;

/** Subscribes a component to the store; selector re-runs when the store changes. */
export function useDb<T>(selector: (d: DB) => T, deps: unknown[] = []): T | undefined {
  const r = useSyncExternalStore(subscribe, getRev, getRev);
  // Hook générique : les dépendances du sélecteur sont fournies par l’appelant, d’où la liste non littérale.
  return useMemo(
    () => (db ? selector(db) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo
    [r, ...deps],
  );
}

export function useStoreRev() {
  return useSyncExternalStore(subscribe, getRev, getRev);
}
