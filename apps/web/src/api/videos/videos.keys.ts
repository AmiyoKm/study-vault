import type { IVideoFilters } from "@/api/videos/videos.interfaces.ts";

export const videoKeys = {
  list: (filters: IVideoFilters) => ["videos", "list", filters],
} as const;
