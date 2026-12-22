import { Elysia } from "elysia";

import { listVideos } from "#api/modules/library/application/video/list-videos.use-case";
import { saveProgress } from "#api/modules/library/application/video/save-progress.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { videoParams } from "#api/modules/library/http/file/file.model";
import {
  videoListQuery,
  videoListResponse,
  videoProgressBody,
} from "#api/modules/library/http/video/video.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createVideoController(library: Pick<ILibrary, "videos">) {
  return new Elysia({ name: "library.video" })
    .get(ROUTES.VIDEOS, ({ query }) => listVideos(library, query), {
      query: videoListQuery,
      response: { 200: videoListResponse, 422: errorBody, 500: errorBody },
    })
    .put(
      ROUTES.VIDEO_PROGRESS,
      async ({ params, body }) => {
        await saveProgress(library, params.name, body);
        return noContent();
      },
      {
        params: videoParams,
        body: videoProgressBody,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    );
}
