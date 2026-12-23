import { CARD_PAGE_SIZE } from "@/api/cards/cards.constants.ts";
import type { ICardFilters } from "@/api/cards/cards.interfaces.ts";
import type { TCardQueue } from "@/api/cards/cards.types.ts";
import { isConflict, isNotFound } from "@/shared/http/http.helpers.ts";

export function ignoreAnswered(error: unknown): void {
  if (isNotFound(error) || isConflict(error)) {
    return;
  }
  throw error;
}

export function readQueueStaleTime(queue: TCardQueue | undefined): number {
  if (!queue?.cards.length) {
    return 0;
  }
  return Number.POSITIVE_INFINITY;
}

export function toCardQuery({ isTrap, page = 1 }: ICardFilters) {
  return { page, pageSize: CARD_PAGE_SIZE, ...(isTrap && { isTrap }) };
}
