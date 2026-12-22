import { Link } from "@tanstack/react-router";

import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item.tsx";
import { toSteps } from "@/features/library/components/dashboard/TopicTile/TopicTile.helpers.ts";
import type { ITopicTileProps } from "@/features/library/components/dashboard/TopicTile/TopicTile.interfaces.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function TopicTile({ progress }: ITopicTileProps) {
  const { topic, icon, itemCount, completedItemCount } = progress;
  return (
    <li data-tone={toTopicStyle(topic).tone}>
      <Item
        variant="outline"
        className="bg-card"
        render={<Link to="/library" search={{ topic }} />}
      >
        <ItemMedia variant="icon">
          <TopicIcon topic={topic} icon={icon} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{topic}</ItemTitle>
        </ItemContent>
        <ItemActions className="text-muted-foreground tabular-nums">
          {completedItemCount} of {itemCount} done
        </ItemActions>
        <ItemFooter aria-hidden="true" className="gap-1">
          {toSteps(progress).map(({ number, status }) => (
            <span
              key={number}
              data-status={status}
              className="bg-tone-field data-[status=completed]:bg-tone data-[status=opened]:border-tone data-[status=opened]:bg-tone/50 h-2 flex-1 rounded-sm data-[status=opened]:border"
            />
          ))}
        </ItemFooter>
      </Item>
    </li>
  );
}
