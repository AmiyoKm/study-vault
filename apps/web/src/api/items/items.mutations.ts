import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { deleteItem, updateItem, uploadItem } from "@/api/items/items.helpers.ts";
import type { IItemSave } from "@/api/items/items.interfaces.ts";
import { itemKeys } from "@/api/items/items.keys.ts";

export function useUploadItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadItem,
    onSettled: () => queryClient.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useSaveItem() {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: "save-item" },
    mutationFn: ({ slug, isSaved }: IItemSave) =>
      ensureDone(api.items({ slug }).patch({ isSaved })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: itemKeys.all }),
  });
}

export function useVisitItem() {
  return useMutation({
    mutationFn: (slug: string) => ensureDone(api.items({ slug }).visit.put()),
  });
}

export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteItem,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: itemKeys.lists }),
        queryClient.invalidateQueries({ queryKey: itemKeys.facets }),
      ]),
  });
}
