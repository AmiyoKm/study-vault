import { Link } from "@tanstack/react-router";

import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item.tsx";
import {
  toMasteryPercent,
  toSteps,
  toTopicLink,
} from "@/features/library/components/dashboard/TopicTile/TopicTile.helpers.ts";
import type { ITopicTileProps } from "@/features/library/components/dashboard/TopicTile/TopicTile.interfaces.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function TopicTile({ progress }: ITopicTileProps) {
  const { topic, icon, itemCount, completedItemCount, cardCount } = progress;
  return (
    <li data-tone={toTopicStyle(topic).tone}>
      <Item
        variant="outline"
        className="bg-card h-full"
        render={<Link {...toTopicLink(progress)} />}
      >
        <ItemMedia variant="icon">
          <TopicIcon topic={topic} icon={icon} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{topic}</ItemTitle>
          {cardCount > 0 && (
            <ItemDescription className="tabular-nums">
              {toMasteryPercent(progress)}% mastered
            </ItemDescription>
          )}
        </ItemContent>
        {itemCount > 0 && (
          <ItemActions className="text-muted-foreground tabular-nums">
            {completedItemCount} of {itemCount} done
          </ItemActions>
        )}
        {itemCount > 0 && (
          <ItemFooter aria-hidden="true" className="gap-1">
            {toSteps(progress).map(({ number, status }) => (
              <span
                key={number}
                data-status={status}
                className="bg-tone-field data-[status=completed]:bg-tone data-[status=opened]:border-tone data-[status=opened]:bg-tone/50 h-2 flex-1 rounded-sm data-[status=opened]:border"
              />
            ))}
          </ItemFooter>
        )}
      </Item>
    </li>
  );
}
