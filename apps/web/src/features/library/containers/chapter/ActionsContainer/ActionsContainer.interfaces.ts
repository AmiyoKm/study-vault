import type { TItem } from "@/api/items/items.types.ts";
import type { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export interface IActionsContainerProps {
  item: Pick<TItem, "slug" | "title" | "topic" | "labels" | "isSaved" | "isCompleted">;
  hasHeadings: boolean;
  hasVideos: boolean;
  isOutlineOpen: boolean;
  outlineId: string;
  activePanel: EChapterPanel | null;
  onOutlineToggle: () => void;
  onPanelToggle: (panel: EChapterPanel) => void;
}
