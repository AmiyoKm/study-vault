import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ANNOTATION_PAGE_SIZE } from "@/api/annotations/annotations.constants.ts";
import type { IAnnotationFilters } from "@/api/annotations/annotations.interfaces.ts";
import { annotationKeys } from "@/api/annotations/annotations.keys.ts";
import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";

export function useAnnotations(filters: IAnnotationFilters) {
  const { itemSlug, kind, q, page = 1, pageSize = ANNOTATION_PAGE_SIZE } = filters;
  return useQuery({
    queryKey: annotationKeys.list({ itemSlug, kind, q, page, pageSize }),
    queryFn: ({ signal }) =>
      ensureOk(
        api.annotations.get({
          query: {
            page,
            pageSize,
            ...(itemSlug && { itemSlug }),
            ...(kind && { kind }),
            ...(q && { q }),
          },
          fetch: { signal },
        }),
      ),
    ...(itemSlug === undefined && { placeholderData: keepPreviousData }),
  });
}
