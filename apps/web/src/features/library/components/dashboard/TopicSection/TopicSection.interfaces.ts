import type { TTopicProgress } from "@/api/dashboard/dashboard.types.ts";

export interface ITopicSectionProps {
  topics: TTopicProgress[];
  videoCount: number;
  watchedVideoCount: number;
}
