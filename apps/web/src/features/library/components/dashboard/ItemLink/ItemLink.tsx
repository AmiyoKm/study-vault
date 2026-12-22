import { Link } from "@tanstack/react-router";
import { BookOpenIcon } from "lucide-react";

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item.tsx";
import type { IItemLinkProps } from "@/features/library/components/dashboard/ItemLink/ItemLink.interfaces.ts";

export function ItemLink({ item: { slug, title, topic }, note }: IItemLinkProps) {
  return (
    <li className="py-1">
      <Item render={<Link to="/items/$slug" params={{ slug }} />}>
        <ItemMedia variant="icon">
          <BookOpenIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription className="line-clamp-1">
            {[topic, note].filter(Boolean).join(" · ")}
          </ItemDescription>
        </ItemContent>
      </Item>
    </li>
  );
}
