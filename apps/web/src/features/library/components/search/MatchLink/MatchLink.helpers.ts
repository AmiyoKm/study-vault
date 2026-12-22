import type { TItemMatch } from "@/api/items/items.types.ts";

export function toMatchTitle({ heading, video }: TItemMatch): string {
  if (heading || !video) {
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
