import { Link } from "@tanstack/react-router";

import { Badge } from "@/components/ui/badge.tsx";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item.tsx";
import type { IItemRowProps } from "@/features/library/components/ItemRow/ItemRow.interfaces.ts";
import { MatchLink } from "@/features/library/components/MatchLink/index.ts";

export function ItemRow({ item: { slug, title, topic, day, labels, matches } }: IItemRowProps) {
  return (
    <li className="flex flex-col gap-1 py-2">
      <Item render={<Link to="/items/$slug" params={{ slug }} />}>
        <ItemContent className="basis-full sm:basis-0">
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription>{topic}</ItemDescription>
        </ItemContent>
        <ItemActions className="flex-wrap">
          {labels.map((label) => (
            <Badge key={label} variant="secondary">
              {label}
            </Badge>
          ))}
          {day !== null && (
            <span className="text-muted-foreground text-sm tabular-nums">Day {day}</span>
          )}
        </ItemActions>
      </Item>
      {matches.map((match) => (
        <MatchLink key={`${match.anchor}-${match.snippet}`} slug={slug} match={match} />
      ))}
    </li>
  );
}
