import type { IItemFilters } from "@/api/items/items.interfaces.ts";

export const itemKeys = {
  all: ["items"],
  lists: ["items", "list"],
  list: (filters: IItemFilters) => ["items", "list", filters],
  detail: (slug: string) => ["items", "detail", slug],
  facets: ["items", "facets"],
} as const;
