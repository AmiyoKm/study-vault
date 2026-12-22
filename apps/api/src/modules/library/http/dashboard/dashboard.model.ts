import { t } from "elysia";

import { videoResponse } from "#api/modules/library/http/video/video.model";

const dashboardItem = t.Object({
  slug: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  title: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  topic: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  createdAt: t.Integer(),
  lastOpenedAt: t.Nullable(t.Integer()),
});

const topicProgress = t.Object({
  topic: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  itemCount: t.Integer(),
  openedItemCount: t.Integer(),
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
});
