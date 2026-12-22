import { Link } from "@tanstack/react-router";

import { TopicCover } from "@/components/topic/TopicCover/index.ts";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item.tsx";
import type { IItemLinkProps } from "@/features/library/components/dashboard/ItemLink/ItemLink.interfaces.ts";

export function ItemLink({ item: { slug, title, topic }, note }: IItemLinkProps) {
  return (
    <li>
      <Item render={<Link to="/items/$slug" params={{ slug }} />}>
        <ItemMedia variant="image">
          <TopicCover topic={topic} seed={slug} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription className="line-clamp-1">
            {topic} · {note}
          </ItemDescription>
        </ItemContent>
      </Item>
    </li>
  );
}
