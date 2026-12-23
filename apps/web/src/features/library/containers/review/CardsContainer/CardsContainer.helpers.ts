import type { ICardFilters } from "@/api/cards/cards.interfaces.ts";
import { TRAP_FILTER } from "@/features/library/containers/review/CardsContainer/CardsContainer.constants.ts";
import { toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export function toCardSearch(search: Record<string, unknown>): ICardFilters {
  return { isTrap: search["isTrap"] === true || undefined, ...toPageSearch(search) };
}

export function toFilterValue({ isTrap }: ICardFilters): "" | typeof TRAP_FILTER {
  if (!isTrap) {
    return "";
  }
  return TRAP_FILTER;
}
