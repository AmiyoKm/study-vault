import { CardGrid } from "@/components/layout/CardGrid/index.ts";
import { ItemCard } from "@/features/library/components/card/ItemCard/index.ts";
import type { IItemListProps } from "@/features/library/components/list/ItemList/ItemList.interfaces.ts";
import { ItemRow } from "@/features/library/components/list/ItemRow/index.ts";

export function ItemList({ items, hasMatches }: IItemListProps) {
  if (!hasMatches) {
    return (
      <CardGrid>
        {items.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </CardGrid>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} />
      ))}
    </ul>
  );
}
