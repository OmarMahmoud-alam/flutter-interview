"use client";

import { useSyncExternalStore, type ReactNode } from "react";

export type Lang = "en" | "ar";

import { LANG_KEY as KEY } from "./lang-script";

const listeners = new Set<() => void>();

function read(): Lang {
  return document.documentElement.dataset.lang === "ar" ? "ar" : "en";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLang(lang: Lang) {
  const html = document.documentElement;
  html.dataset.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";
  html.lang = lang;
  localStorage.setItem(KEY, lang);
  listeners.forEach((l) => l());
}

/** Current language. "en" during server render and the first hydration pass. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en" as Lang);
}

/**
 * Renders both languages; CSS shows the active one (see globals.css).
 * Works in server and client components and needs no state, so static pages show
 * the right language immediately.
 */
export function T({ en, ar }: { en: ReactNode; ar: ReactNode }) {
  return (
    <>
      <span className="lang-en">{en}</span>
      <span className="lang-ar">{ar}</span>
    </>
  );
}
