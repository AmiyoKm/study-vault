import type { TAnnotationKind } from "@/api/annotations/annotations.types.ts";

export interface IAnnotationFilters {
  itemSlug?: string | undefined;
  kind?: TAnnotationKind | undefined;
  q?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}
