import type { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export interface IChapterActionsProps {
  isSaved: boolean;
  isCompleted: boolean;
  hasHeadings: boolean;
  hasVideos: boolean;
  isOutlineOpen: boolean;
  outlineId: string;
  activePanel: EChapterPanel | null;
  onSaveToggle: () => void;
  onCompleteToggle: () => void;
  onOutlineToggle: () => void;
  onPanelToggle: (panel: EChapterPanel) => void;
  onEdit: () => void;
  onDelete: () => void;
}
