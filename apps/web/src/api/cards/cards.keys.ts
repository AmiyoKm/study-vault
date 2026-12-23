import type { ICardFilters } from "@/api/cards/cards.interfaces.ts";

export const cardKeys = {
  lists: ["cards", "list"],
  list: (filters: ICardFilters) => ["cards", "list", filters],
  due: ["cards", "due"],
} as const;
