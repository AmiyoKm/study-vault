import { PlayIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { CoverCard } from "@/features/library/components/card/CoverCard/index.ts";
import {
  isStarted,
  toPlayedPercent,
  toResumeTarget,
} from "@/features/library/components/video/VideoCard/VideoCard.helpers.ts";
import type { IVideoCardProps } from "@/features/library/components/video/VideoCard/VideoCard.interfaces.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

export function VideoCard({ video }: IVideoCardProps) {
  const { fileName, title, itemSlug, itemTitle, itemTopic, isWatched } = video;
  return (
    <CoverCard
      slug={itemSlug}
      target={toResumeTarget(video)}
      topic={itemTopic}
      seed={fileName}
      title={title}
      note={itemTitle}
      badge={
        <>
          <span
            data-tone={toTopicStyle(itemTopic).tone}
            className="bg-tone-ink text-tone-field ring-tone-field absolute bottom-3 left-3 flex size-8 items-center justify-center rounded-full ring-4"
          >
            <PlayIcon className="size-4 fill-current" />
          </span>
          {isWatched && <Badge className="absolute right-3 bottom-3">Watched</Badge>}
          {isStarted(video) && (
            <Badge className="absolute right-3 bottom-3 tabular-nums">
              {formatClock(video.resumeSeconds)} / {formatClock(video.durationSeconds)}
            </Badge>
          )}
        </>
      }
    >
      {isStarted(video) && <Progress aria-label="Played" value={toPlayedPercent(video)} />}
    </CoverCard>
  );
}
