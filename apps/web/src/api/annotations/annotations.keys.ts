import type { IAnnotationFilters } from "@/api/annotations/annotations.interfaces.ts";

export const annotationKeys = {
  all: ["annotations"] as const,
  lists: ["annotations", "list"] as const,
  list: (filters: IAnnotationFilters) => ["annotations", "list", filters] as const,
};
