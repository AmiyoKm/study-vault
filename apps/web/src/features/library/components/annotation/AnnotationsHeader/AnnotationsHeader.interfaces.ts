import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";

export interface IAnnotationsHeaderProps {
  filter: TAnnotationFilter;
  canBookmarkVideo: boolean;
  isCreating: boolean;
  onFilterChange: (filter: TAnnotationFilter) => void;
  onBookmarkVideo: () => void;
}
