import { Link } from "@tanstack/react-router";
import { CircleCheckIcon, PlayIcon } from "lucide-react";

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import {
  isStarted,
  toPlayedPercent,
  toResumeTarget,
} from "@/features/library/components/video/VideoRow/VideoRow.helpers.ts";
import type { IVideoRowProps } from "@/features/library/components/video/VideoRow/VideoRow.interfaces.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

export function VideoRow({ video }: IVideoRowProps) {
  const { title, itemSlug, itemTitle, resumeSeconds, durationSeconds, isWatched } = video;
  return (
    <li className="py-1">
      <Item
        render={
          <Link to="/items/$slug" params={{ slug: itemSlug }} search={toResumeTarget(video)} />
        }
      >
        <ItemMedia variant="icon">
          <PlayIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription className="line-clamp-1">{itemTitle}</ItemDescription>
        </ItemContent>
        <ItemActions className="text-muted-foreground text-xs tabular-nums">
          {isStarted(video) && `${formatClock(resumeSeconds)} / ${formatClock(durationSeconds)}`}
          {isWatched && <CircleCheckIcon aria-label="Watched" className="size-4" />}
        </ItemActions>
        {isStarted(video) && (
          <ItemFooter>
            <Progress aria-label="Played" value={toPlayedPercent(video)} className="w-full" />
          </ItemFooter>
        )}
      </Item>
    </li>
  );
}
