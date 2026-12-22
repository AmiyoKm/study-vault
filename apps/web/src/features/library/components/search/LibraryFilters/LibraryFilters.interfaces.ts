import type { IItemFilters } from "@/api/items/items.interfaces.ts";
import type { TItemFacets } from "@/api/items/items.types.ts";

export interface ILibraryFiltersProps {
  filters: IItemFilters;
  facets: TItemFacets | undefined;
  isSearching: boolean;
  onChange: (changes: IItemFilters) => void;
}
