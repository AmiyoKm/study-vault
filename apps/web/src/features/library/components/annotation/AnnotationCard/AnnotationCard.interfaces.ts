import type { TAnnotation } from "@/api/annotations/annotations.types.ts";

export interface IAnnotationCardProps {
  annotation: TAnnotation;
  isHighlighted?: boolean | undefined;
  showItemTitle?: boolean | undefined;
  isSaving: boolean;
  isDeleting: boolean;
  onJump: (annotation: TAnnotation) => void;
  onSaveNote: (id: number, note: string) => void;
  onDelete: (id: number) => void;
}
