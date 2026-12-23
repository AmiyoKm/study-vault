import { ANNOTATION_KIND } from "@/api/annotations/annotations.constants.ts";
import type { TAnnotationFilter } from "@/features/library/components/annotation/AnnotationsPanel/AnnotationsPanel.types.ts";

export const FILTER_OPTIONS: Array<{ value: TAnnotationFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: ANNOTATION_KIND.HIGHLIGHT, label: "Highlights" },
  { value: ANNOTATION_KIND.BOOKMARK, label: "Bookmarks" },
];
