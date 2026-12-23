import { useMutation, useQueryClient } from "@tanstack/react-query";

import { annotationKeys } from "@/api/annotations/annotations.keys.ts";
import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { dashboardKeys } from "@/api/dashboard/dashboard.keys.ts";
import { ITEM_COMPLETE_PERCENT } from "@/api/items/items.constants.ts";
import { deleteItem, updateItem, uploadItem } from "@/api/items/items.helpers.ts";
import type { IItemSave } from "@/api/items/items.interfaces.ts";
import { itemKeys } from "@/api/items/items.keys.ts";
import type {
  TItemComplete,
  TItemDetail,
  TItemListPage,
  TItemProgressUpdate,
} from "@/api/items/items.types.ts";

function mergeItemProgress<
  T extends Pick<TItemDetail, "lastAnchor" | "readPercent" | "isCompleted">,
>(
  item: T,
  { lastAnchor, readPercent }: Pick<TItemProgressUpdate, "lastAnchor" | "readPercent">,
): T {
  const crossedComplete =
    item.readPercent < ITEM_COMPLETE_PERCENT && readPercent >= ITEM_COMPLETE_PERCENT;
  return {
    ...item,
    lastAnchor,
    readPercent: Math.max(item.readPercent, readPercent),
    isCompleted: item.isCompleted || crossedComplete,
  };
}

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
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: itemKeys.all }),
        queryClient.invalidateQueries({ queryKey: annotationKeys.all }),
      ]),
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

export function useCompleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: "item-progress" },
    mutationFn: ({ slug, isCompleted }: TItemComplete) =>
      ensureDone(api.items({ slug }).patch({ isCompleted })),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: itemKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ]),
  });
}

export function useSaveItemProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: "item-progress" },
    mutationFn: ({ slug, lastAnchor, readPercent }: TItemProgressUpdate) =>
      ensureDone(
        api
          .items({ slug })
          .progress.put({ lastAnchor, readPercent }, { fetch: { keepalive: true } }),
      ),
    onSuccess: (_data, progress) => {
      queryClient.setQueryData<TItemDetail>(itemKeys.detail(progress.slug), (old) => {
        if (!old) {
          return old;
        }
        return mergeItemProgress(old, progress);
      });
      queryClient.setQueriesData<TItemListPage>({ queryKey: itemKeys.lists }, (old) => {
        if (!old) {
          return old;
        }
        return {
          ...old,
          items: old.items.map((item) => {
            if (item.slug !== progress.slug) {
              return item;
            }
            return mergeItemProgress(item, progress);
          }),
        };
      });
      return queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    },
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
        queryClient.invalidateQueries({ queryKey: annotationKeys.all }),
      ]),
  });
}
