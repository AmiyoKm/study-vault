import { Link } from "@tanstack/react-router";

import { TopicCover } from "@/components/topic/TopicCover/index.ts";
import { Badge } from "@/components/ui/badge.tsx";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item.tsx";
import type { IItemRowProps } from "@/features/library/components/list/ItemRow/ItemRow.interfaces.ts";
import { MatchLink } from "@/features/library/components/search/MatchLink/index.ts";

export function ItemRow({ item: { slug, title, topic, labels, matches } }: IItemRowProps) {
  return (
    <li className="bg-card flex flex-col gap-1 rounded-lg border p-1">
      <Item render={<Link to="/items/$slug" params={{ slug }} />}>
        <ItemMedia variant="image">
          <TopicCover topic={topic} seed={slug} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription>{topic}</ItemDescription>
        </ItemContent>
        <ItemActions className="basis-full flex-wrap sm:basis-auto">
          {labels.map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
        </ItemActions>
      </Item>
      {matches.map((match) => (
        <MatchLink key={`${match.anchor}-${match.snippet}`} slug={slug} match={match} />
      ))}
    </li>
  );
}
