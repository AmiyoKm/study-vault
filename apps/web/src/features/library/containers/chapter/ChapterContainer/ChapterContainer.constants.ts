import { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export const PANEL_TITLE: Record<EChapterPanel, string> = {
  [EChapterPanel.CHAT]: "Ask AI",
  [EChapterPanel.NOTES]: "Notes",
  [EChapterPanel.TRANSCRIPT]: "Transcript",
};
