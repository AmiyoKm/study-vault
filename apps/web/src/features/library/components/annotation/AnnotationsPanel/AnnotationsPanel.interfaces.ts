import type { TAnnotation } from "@/api/annotations/annotations.types.ts";
import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";
import type { ISelectionRect } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";

export interface IAnnotationsPanelProps {
  annotations: TAnnotation[];
  filter: TAnnotationFilter;
  activeId: number | null;
  pendingNote: ISelectionRect | null;
  canBookmarkVideo: boolean;
  isLoading: boolean;
  error: Error | null;
  isCreating: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  onFilterChange: (filter: TAnnotationFilter) => void;
  onBookmarkVideo: () => void;
  onSavePendingNote: (note: string) => void;
  onCancelPendingNote: () => void;
  onJump: (annotation: TAnnotation) => void;
  onSaveNote: (id: number, note: string) => void;
  onDelete: (id: number) => void;
  onRetry: () => void;
}
