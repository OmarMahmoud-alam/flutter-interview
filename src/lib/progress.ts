"use client";

import { useSyncExternalStore } from "react";

export type Status = "known" | "review";
export type ProgressMap = Record<string, Status>;

const KEY = "fi-progress-v1";
const EMPTY: ProgressMap = {};
const listeners = new Set<() => void>();
let snapshot: ProgressMap | null = null;

function read(): ProgressMap {
  if (snapshot) return snapshot;
  try {
    snapshot = JSON.parse(localStorage.getItem(KEY) ?? "{}") as ProgressMap;
  } catch {
    snapshot = {};
  }
  return snapshot;
}

function write(next: ProgressMap) {
  snapshot = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      snapshot = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setStatus(id: string, status: Status | null) {
  const next = { ...read() };
  if (status) next[id] = status;
  else delete next[id];
  write(next);
}

export function resetProgress(ids?: string[]) {
  if (!ids) return write({});
  const next = { ...read() };
  ids.forEach((id) => delete next[id]);
  write(next);
}

/** Progress from localStorage. Empty during server render / first hydration pass. */
export function useProgress(): ProgressMap {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
