import type { TTopicIcon } from "#api/modules/library/domain/topic/topic.types";
import type { IVideo } from "#api/modules/library/domain/video/video.interfaces";

export interface IDashboardItem {
  slug: string;
  title: string;
  topic: string;
  createdAt: number;
  lastOpenedAt: number | null;
  lastAnchor: string;
  readPercent: number;
  isCompleted: boolean;
}

export interface ITopicProgress {
  topic: string;
  icon: TTopicIcon | null;
  itemCount: number;
  openedItemCount: number;
  completedItemCount: number;
  cardCount: number;
  masteredCardCount: number;
}

export interface IDashboard {
  recentItems: IDashboardItem[];
  nextItems: IDashboardItem[];
  reviewItems: IDashboardItem[];
  newItems: IDashboardItem[];
  startedVideos: IVideo[];
  topics: ITopicProgress[];
  videoCount: number;
  watchedVideoCount: number;
  dueCardCount: number;
}

export interface IDashboardRepository {
  find: (day: number) => Promise<IDashboard>;
}
