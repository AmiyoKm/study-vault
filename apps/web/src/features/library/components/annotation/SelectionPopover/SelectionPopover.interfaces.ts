import type { ISelectionRect } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";

export interface ISelectionPopoverProps {
  selection: ISelectionRect;
  isSaving: boolean;
  onHighlight: () => void;
  onNote: () => void;
  onAskAi: () => void;
}
