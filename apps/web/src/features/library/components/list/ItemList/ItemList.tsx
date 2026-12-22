import type { IItemListProps } from "@/features/library/components/list/ItemList/ItemList.interfaces.ts";
import { ItemRow } from "@/features/library/components/list/ItemRow/index.ts";

export function ItemList({ items }: IItemListProps) {
  return (
    <ul className="divide-y border-y">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}
