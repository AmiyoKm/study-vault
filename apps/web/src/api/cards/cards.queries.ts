import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { readQueueStaleTime, toCardQuery } from "@/api/cards/cards.helpers.ts";
import type { ICardFilters } from "@/api/cards/cards.interfaces.ts";
import { cardKeys } from "@/api/cards/cards.keys.ts";
import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";

export function useCards(filters: ICardFilters) {
  return useQuery({
    queryKey: cardKeys.list(filters),
    queryFn: ({ signal }) =>
      ensureOk(
        api.cards.get({
          query: toCardQuery(filters),
          fetch: { signal },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useDueCards() {
  return useQuery({
    queryKey: cardKeys.due,
    queryFn: ({ signal }) => ensureOk(api.cards.due.get({ fetch: { signal } })),
    staleTime: ({ state }) => readQueueStaleTime(state.data),
    gcTime: 0,
  });
}
