import { useSyncExternalStore } from "react";

export function readSelection(chapter: Document | null): string {
  return chapter?.getSelection()?.toString().trim() ?? "";
}

export function useSelectedText(chapter: Document): string {
  function subscribe(onChange: () => void): () => void {
    chapter.addEventListener("selectionchange", onChange);
    return () => chapter.removeEventListener("selectionchange", onChange);
  }

  return useSyncExternalStore(subscribe, () => readSelection(chapter));
}
