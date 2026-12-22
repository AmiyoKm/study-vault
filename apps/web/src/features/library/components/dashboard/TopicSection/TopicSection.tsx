import { Link } from "@tanstack/react-router";

import { Section } from "@/components/layout/Section/index.ts";
import { Item, ItemActions, ItemContent, ItemFooter, ItemTitle } from "@/components/ui/item.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import type { ITopicSectionProps } from "@/features/library/components/dashboard/TopicSection/TopicSection.interfaces.ts";

export function TopicSection({ topics, videoCount, watchedVideoCount }: ITopicSectionProps) {
  return (
    <Section title="Topics" note={`${watchedVideoCount} of ${videoCount} videos watched`}>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {topics.map(({ topic, itemCount, openedItemCount }) => (
          <li key={topic}>
            <Item variant="outline" render={<Link to="/library" search={{ topic }} />}>
              <ItemContent>
                <ItemTitle>{topic}</ItemTitle>
              </ItemContent>
              <ItemActions className="text-muted-foreground text-xs tabular-nums">
                {openedItemCount} of {itemCount} opened
              </ItemActions>
              <ItemFooter>
                <Progress
                  aria-label={topic}
                  value={openedItemCount}
                  max={itemCount}
                  className="w-full"
                />
              </ItemFooter>
            </Item>
          </li>
        ))}
      </ul>
    </Section>
  );
}
