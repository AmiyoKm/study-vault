import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteItem, updateItem, uploadItem } from "@/api/items/items.helpers.ts";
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
