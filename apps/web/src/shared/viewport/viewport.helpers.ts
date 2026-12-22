import { useSyncExternalStore } from "react";

import { DESKTOP_QUERY } from "@/shared/viewport/viewport.constants.ts";

function subscribe(onChange: () => void): () => void {
  const media = globalThis.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function readIsDesktop(): boolean {
  return globalThis.matchMedia(DESKTOP_QUERY).matches;
}

export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, readIsDesktop);
}
