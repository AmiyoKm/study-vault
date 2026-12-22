import type { TItem } from "@/api/items/items.types.ts";

export interface ILibraryResultsProps {
  items: TItem[];
  page: number;
  pageSize: number;
  total: number;
  isFiltered: boolean;
  onClear: () => void;
  onPageChange: (page: number) => void;
}
