import type { TItem } from "@/api/items/items.types.ts";

export interface IItemListProps {
  items: TItem[];
  hasMatches: boolean;
}
