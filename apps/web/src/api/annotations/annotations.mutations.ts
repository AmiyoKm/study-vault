import { useMutation, useQueryClient } from "@tanstack/react-query";

import { annotationKeys } from "@/api/annotations/annotations.keys.ts";
import type { TAnnotationCreate, TAnnotationUpdate } from "@/api/annotations/annotations.types.ts";
import { ensureDone, ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { itemKeys } from "@/api/items/items.keys.ts";

function invalidateAnnotationsAndSearch(queryClient: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: annotationKeys.all }),
    queryClient.invalidateQueries({ queryKey: itemKeys.lists }),
  ]);
}

export function useCreateAnnotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, ...body }: TAnnotationCreate) =>
      ensureOk(api.items({ slug }).annotations.post(body)),
    onSuccess: () => invalidateAnnotationsAndSearch(queryClient),
  });
}

export function useUpdateAnnotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: TAnnotationUpdate) =>
      ensureOk(api.annotations({ id }).patch({ note })),
    onSuccess: () => invalidateAnnotationsAndSearch(queryClient),
  });
}

export function useDeleteAnnotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ensureDone(api.annotations({ id }).delete()),
    onSuccess: () => invalidateAnnotationsAndSearch(queryClient),
  });
}
