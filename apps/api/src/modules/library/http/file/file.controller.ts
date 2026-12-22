import { Elysia } from "elysia";

import { saveFile } from "#api/modules/library/application/file/save-file.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import {
  toChapterResponse,
  toVideoReadOptions,
  toVideoResponse,
} from "#api/modules/library/http/file/file.helpers";
import { fileHeaders, fileParams, videoParams } from "#api/modules/library/http/file/file.model";
import { itemParams } from "#api/modules/library/http/item/item.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createFileController(library: ILibrary) {
  return new Elysia({ name: "library.file" })
    .put(
      ROUTES.ITEM_FILE,
      async ({ params, headers, request }) => {
        await saveFile(library, {
          ...params,
          size: headers["content-length"],
          body: request.body,
        });
        return noContent();
      },
      {
        parse: "none",
        params: fileParams,
        headers: fileHeaders,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    )
    .get(
      ROUTES.CHAPTER,
      async ({ params }) => toChapterResponse(await library.files.readChapter(params.slug)),
      { params: itemParams, response: { 404: errorBody, 422: errorBody, 500: errorBody } },
    )
    .get(
      ROUTES.VIDEO,
      async ({ params, request }) =>
        toVideoResponse(await library.files.readVideo(params.name, toVideoReadOptions(request))),
      {
        params: videoParams,
        response: { 404: errorBody, 416: errorBody, 422: errorBody, 500: errorBody },
      },
    );
}
