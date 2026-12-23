import type { IVideoFilters } from "@/api/videos/videos.interfaces.ts";

export const videoKeys = {
  list: (filters: IVideoFilters) => ["videos", "list", filters],
  byItem: (slug: string) => ["videos", "item", slug],
  subtitles: (fileName: string) => ["videos", "subtitles", fileName],
} as const;
