import type { TDashboardItem } from "@/api/dashboard/dashboard.types.ts";
import type { TVideo } from "@/api/videos/videos.types.ts";

export interface IContinueSectionProps {
  lastItem: TDashboardItem | undefined;
  startedVideos: TVideo[];
}
