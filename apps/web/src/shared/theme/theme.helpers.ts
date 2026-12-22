import { useSyncExternalStore } from "react";

import { THEME_ATTRIBUTE, THEME_STORAGE_KEY } from "@/shared/theme/theme.constants.ts";
import { ETheme } from "@/shared/theme/theme.enums.ts";

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: [THEME_ATTRIBUTE] });
  return () => observer.disconnect();
}

export function toTheme(value: unknown): ETheme {
  return Object.values(ETheme).find((theme) => theme === value) ?? ETheme.SYSTEM;
}

export function readTheme(): ETheme {
  return toTheme(document.documentElement.getAttribute(THEME_ATTRIBUTE));
}

export function saveTheme(theme: ETheme): void {
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);
}

export function useTheme(): ETheme {
  return useSyncExternalStore(subscribe, readTheme);
}
