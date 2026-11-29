"use client";

import { useSyncExternalStore } from "react";

export const THEMES = ["amber", "green", "mono"] as const;
export type Theme = (typeof THEMES)[number];

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const emit = () => listeners.forEach((fn) => fn());

const read = () => {
  const ds = document.documentElement.dataset;
  return `${ds.theme ?? "amber"}|${ds.crt ?? "on"}`;
};

function write(key: "theme" | "crt", value: string) {
  document.documentElement.dataset[key] = value;
  try {
    localStorage.setItem(`os.${key}`, value);
  } catch {}
  emit();
}

/** Theme + CRT FX live on <html data-theme data-crt>, set before first paint by the inline script in layout.tsx. */
export function usePrefs() {
  const snap = useSyncExternalStore(subscribe, read, () => "amber|on");
  const [theme, crt] = snap.split("|") as [Theme, string];
  return {
    theme,
    crt: crt === "on",
    setTheme: (t: Theme) => write("theme", t),
    cycleTheme: () => write("theme", THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]),
    setCrt: (on: boolean) => write("crt", on ? "on" : "off"),
  };
}

