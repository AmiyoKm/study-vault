import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { toItemQuery } from "@/api/items/items.helpers.ts";
import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import { itemKeys } from "@/api/items/items.keys.ts";

export function useItems(filters: IItemFilters) {
  return useQuery({
    queryKey: itemKeys.list(filters),
    queryFn: ({ signal }) =>
      ensureOk(
        api.items.get({
          query: toItemQuery(filters),
          fetch: { signal },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useItem(slug: string) {
  return useQuery({
    queryKey: itemKeys.detail(slug),
    queryFn: ({ signal }) => ensureOk(api.items({ slug }).get({ fetch: { signal } })),
  });
}

export function useFacets() {
  return useQuery({
    queryKey: itemKeys.facets,
    queryFn: ({ signal }) => ensureOk(api.facets.get({ fetch: { signal } })),
  });
}
