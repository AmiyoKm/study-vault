import { t } from "elysia";

import { topicResponse } from "#api/modules/library/http/topic/topic.model";
import { videoResponse } from "#api/modules/library/http/video/video.model";

const dashboardItem = t.Object({
  slug: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  title: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  topic: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  createdAt: t.Integer(),
  lastOpenedAt: t.Nullable(t.Integer()),
  lastAnchor: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  readPercent: t.Integer(),
  isCompleted: t.Boolean(),
});

const topicProgress = t.Object({
  topic: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  icon: topicResponse.properties.icon,
  itemCount: t.Integer(),
  openedItemCount: t.Integer(),
  completedItemCount: t.Integer(),
  cardCount: t.Integer(),
  masteredCardCount: t.Integer(),
});

export const dashboardResponse = t.Object({
  recentItems: t.Array(dashboardItem),
  nextItems: t.Array(dashboardItem),
  reviewItems: t.Array(dashboardItem),
  newItems: t.Array(dashboardItem),
  startedVideos: t.Array(videoResponse),
  topics: t.Array(topicProgress),
  videoCount: t.Integer(),
  watchedVideoCount: t.Integer(),
  dueCardCount: t.Integer(),
});
