import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item.tsx";
import type { IItemListProps } from "@/features/library/components/ItemList/ItemList.interfaces.ts";
import { LibraryEmpty } from "@/features/library/components/LibraryEmpty/index.ts";

export function ItemList({ items }: IItemListProps) {
  if (items.length === 0) {
    return <LibraryEmpty />;
  }
  return (
    <ItemGroup className="gap-2">
      {items.map(({ id, title, topic, day }) => (
        <Item key={id} variant="outline" role="listitem">
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{topic}</ItemDescription>
          </ItemContent>
          {day !== null && (
            <ItemActions className="text-muted-foreground text-sm tabular-nums">
              Day {day}
            </ItemActions>
          )}
        </Item>
      ))}
    </ItemGroup>
  );
}
