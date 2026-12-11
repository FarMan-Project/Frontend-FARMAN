"use client";

import { useSyncExternalStore } from "react";

const KEY = "farman:forcedOffline";
let browserOnline = typeof navigator === "undefined" ? true : navigator.onLine;
let forcedOffline = false;
const listeners = new Set<() => void>();
let started = false;

function emit() {
  listeners.forEach((l) => l());
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  forcedOffline = window.localStorage.getItem(KEY) === "1";
  browserOnline = navigator.onLine;
  window.addEventListener("online", () => {
    browserOnline = true;
    emit();
  });
  window.addEventListener("offline", () => {
    browserOnline = false;
    emit();
  });
}

export function isOnline() {
  start();
  return browserOnline && !forcedOffline;
}

export function isForcedOffline() {
  start();
  return forcedOffline;
}

/** Demo control: simulate a network cut without touching the device. */
export function setForcedOffline(v: boolean) {
  forcedOffline = v;
  window.localStorage.setItem(KEY, v ? "1" : "0");
  emit();
}

function subscribe(l: () => void) {
  start();
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useOnline() {
  return useSyncExternalStore(subscribe, isOnline, () => true);
}

export function useForcedOffline() {
  return useSyncExternalStore(subscribe, isForcedOffline, () => false);
}
