import { t } from "elysia";

import {
  VIDEO_PAGE_MAX,
  VIDEO_PAGE_SIZE_DEFAULT,
  VIDEO_PAGE_SIZE_MAX,
  VIDEO_SEARCH_MAX_LENGTH,
  VIDEO_SECONDS_MAX,
} from "#api/modules/library/http/video/video.constants";

export const videoListQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: VIDEO_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({
    minimum: 1,
    maximum: VIDEO_PAGE_SIZE_MAX,
    default: VIDEO_PAGE_SIZE_DEFAULT,
  }),
  q: t.Optional(t.String({ maxLength: VIDEO_SEARCH_MAX_LENGTH })),
});

export const videoProgressBody = t.Object({
  resumeSeconds: t.Integer({ minimum: 0, maximum: VIDEO_SECONDS_MAX }),
  durationSeconds: t.Integer({ minimum: 1, maximum: VIDEO_SECONDS_MAX }),
});

export const videoResponse = t.Object({
  fileName: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  title: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  itemSlug: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  itemTitle: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  itemTopic: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  resumeSeconds: t.Integer(),
  durationSeconds: t.Integer(),
  isWatched: t.Boolean(),
});

export const videoListResponse = t.Object({
  videos: t.Array(videoResponse),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});

export const itemVideosResponse = t.Object({
  videos: t.Array(
    t.Object({
      fileName: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
      title: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
      position: t.Integer(),
      resumeSeconds: t.Integer(),
      isWatched: t.Boolean(),
      hasSubtitles: t.Boolean(),
    }),
  ),
});

export const videoSubtitlesResponse = t.Object({
  fileName: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  title: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  cues: t.Array(
    t.Object({
      startSeconds: t.Number(),
      text: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
    }),
  ),
});
