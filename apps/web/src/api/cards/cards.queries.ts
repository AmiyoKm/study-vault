import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { CARD_PAGE_SIZE } from "@/api/cards/cards.constants.ts";
import { readQueueStaleTime } from "@/api/cards/cards.helpers.ts";
import { cardKeys } from "@/api/cards/cards.keys.ts";
import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";

export function useCards(page = 1) {
  return useQuery({
    queryKey: cardKeys.list(page),
    queryFn: ({ signal }) =>
      ensureOk(api.cards.get({ query: { page, pageSize: CARD_PAGE_SIZE }, fetch: { signal } })),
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
