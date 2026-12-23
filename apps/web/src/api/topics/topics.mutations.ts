import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cardKeys } from "@/api/cards/cards.keys.ts";
import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { dashboardKeys } from "@/api/dashboard/dashboard.keys.ts";
import { itemKeys } from "@/api/items/items.keys.ts";
import type { ITopicIconChange } from "@/api/topics/topics.interfaces.ts";

export function useSaveTopicIcon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (change: ITopicIconChange) => ensureDone(api.topics.patch(change)),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: itemKeys.facets }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        queryClient.invalidateQueries({ queryKey: cardKeys.lists }),
      ]),
  });
}
