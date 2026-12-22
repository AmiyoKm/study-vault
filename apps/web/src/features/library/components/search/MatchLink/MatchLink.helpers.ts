import type { TItemMatch } from "@/api/items/items.types.ts";
import {
  CLOCK_DIGITS,
  SECONDS_PER_MINUTE,
} from "@/features/library/components/search/MatchLink/MatchLink.constants.ts";

export function formatClock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds);
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(CLOCK_DIGITS, "0");
  return `${minutes}:${rest}`;
}

export function toMatchTitle({ heading, video }: TItemMatch): string {
  if (!video) {
    return heading;
  }
  return `Video ${video.position}`;
}

export function toMatchTarget({ video, anchor }: TItemMatch) {
  if (!video) {
    return { hash: anchor, search: {} };
  }
  return {
    hash: "",
    search: { video: video.fileName, time: Math.floor(video.startSeconds) },
  };
}
