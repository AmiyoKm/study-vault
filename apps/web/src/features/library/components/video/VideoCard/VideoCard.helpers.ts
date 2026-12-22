import type { TVideo } from "@/api/videos/videos.types.ts";
import { FULL_PERCENT } from "@/features/library/components/video/VideoCard/VideoCard.constants.ts";
import type { IVideoTarget } from "@/shared/video/video.interfaces.ts";

export function isStarted({ isWatched, resumeSeconds }: TVideo): boolean {
  return !isWatched && resumeSeconds > 0;
}

export function toResumeTarget(video: TVideo): IVideoTarget {
  if (!isStarted(video)) {
    return { video: video.fileName };
  }
  return { video: video.fileName, time: video.resumeSeconds };
}

export function toPlayedPercent({ resumeSeconds, durationSeconds }: TVideo): number {
  return Math.round((resumeSeconds / durationSeconds) * FULL_PERCENT);
}
