import { useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { ITEM_PAGE_SIZE } from "@/api/items/items.constants.ts";
import { itemKeys } from "@/api/items/items.keys.ts";

export function useItems() {
  return useQuery({
    queryKey: itemKeys.all,
    queryFn: ({ signal }) =>
      ensureOk(api.items.get({ query: { page: 1, pageSize: ITEM_PAGE_SIZE }, fetch: { signal } })),
  });
}
