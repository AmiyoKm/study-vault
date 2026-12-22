import type { IChapterLook } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";

export const PROGRESS_STEP_SECONDS = 15;

export const HASH_PREFIX = /^#/u;
export const DIAGRAM_SELECTOR = ".mermaid";

export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";
export const NATIVE_LOOK: IChapterLook = { query: DARK_SCHEME_QUERY, diagramFilter: "none" };
export const INVERTED_LOOK: IChapterLook = {
  query: `not ${DARK_SCHEME_QUERY}`,
  diagramFilter: "invert(1) hue-rotate(180deg)",
};
