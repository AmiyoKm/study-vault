import type { ISelectionRect } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";

export interface INotesPanelContainerProps {
  slug: string;
  chapter: Document | null;
  activeId: number | null;
  pendingNote: ISelectionRect | null;
  canBookmarkVideo: boolean;
  onBookmarkVideo: () => void;
  onSavePendingNote: (note: string) => void;
  onCancelPendingNote: () => void;
  onJumpToHighlight: (id: number, anchor: string) => void;
  onJumpToVideo: (videoName: string, timestampSeconds: number) => void;
  isCreating: boolean;
}
