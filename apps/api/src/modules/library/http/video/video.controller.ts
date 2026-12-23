import { Elysia } from "elysia";

import { listItemVideos } from "#api/modules/library/application/video/list-item-videos.use-case";
import { listSubtitles } from "#api/modules/library/application/video/list-subtitles.use-case";
import { listVideos } from "#api/modules/library/application/video/list-videos.use-case";
import { saveProgress } from "#api/modules/library/application/video/save-progress.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { videoParams } from "#api/modules/library/http/file/file.model";
import { itemParams } from "#api/modules/library/http/item/item.model";
import {
  itemVideosResponse,
  videoListQuery,
  videoListResponse,
  videoProgressBody,
  videoSubtitlesResponse,
} from "#api/modules/library/http/video/video.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createVideoController(library: Pick<ILibrary, "videos">) {
  const getItemVideos = listItemVideos(library);
  const getSubtitles = listSubtitles(library);

  return new Elysia({ name: "library.video" })
    .get(ROUTES.VIDEOS, ({ query }) => listVideos(library, query), {
      query: videoListQuery,
      response: { 200: videoListResponse, 422: errorBody, 500: errorBody },
    })
    .get(ROUTES.ITEM_VIDEOS, ({ params }) => getItemVideos(params.slug), {
      params: itemParams,
      response: { 200: itemVideosResponse, 404: errorBody, 422: errorBody, 500: errorBody },
    })
    .get(ROUTES.VIDEO_SUBTITLES, ({ params }) => getSubtitles(params.name), {
      params: videoParams,
      response: { 200: videoSubtitlesResponse, 404: errorBody, 422: errorBody, 500: errorBody },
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
