import { Elysia } from "elysia";

import { createReader } from "#api/modules/library/application/reader/create-reader.use-case";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import type { ILibraryReader } from "#api/modules/library/domain/reader/reader.interfaces";
import { createAnnotationController } from "#api/modules/library/http/annotation/annotation.controller";
import { createCardController } from "#api/modules/library/http/card/card.controller";
import { createDashboardController } from "#api/modules/library/http/dashboard/dashboard.controller";
import { createFileController } from "#api/modules/library/http/file/file.controller";
import { createItemController } from "#api/modules/library/http/item/item.controller";
import { LIBRARY_ERROR_STATUS } from "#api/modules/library/http/library/library.constants";
import { createTopicController } from "#api/modules/library/http/topic/topic.controller";
import { createVideoController } from "#api/modules/library/http/video/video.controller";
import { annotationRepository } from "#api/modules/library/infrastructure/annotation/annotation.repository";
import { cardScheduler } from "#api/modules/library/infrastructure/card/card.client";
import { cardRepository } from "#api/modules/library/infrastructure/card/card.repository";
import { chapterParser } from "#api/modules/library/infrastructure/chapter/chapter.parser";
import { chapterRepository } from "#api/modules/library/infrastructure/chapter/chapter.repository";
import { dashboardRepository } from "#api/modules/library/infrastructure/dashboard/dashboard.repository";
import { createFileStorage } from "#api/modules/library/infrastructure/file/file.storage";
import { itemRepository } from "#api/modules/library/infrastructure/item/item.repository";
import { searchRepository } from "#api/modules/library/infrastructure/search/search.repository";
import { topicRepository } from "#api/modules/library/infrastructure/topic/topic.repository";
import { videoRepository } from "#api/modules/library/infrastructure/video/video.repository";
import { bindings } from "#api/shared/bindings/bindings.client";
import type { TErrorBody } from "#api/shared/http/http.types";

const library: ILibrary = {
  items: itemRepository,
  videos: videoRepository,
  topics: topicRepository,
  annotations: annotationRepository,
  cards: cardRepository,
  scheduler: cardScheduler,
  search: searchRepository,
  files: createFileStorage(bindings.FILES),
  chapters: chapterRepository,
  dashboard: dashboardRepository,
  parser: chapterParser,
};

export const libraryErrors = new Elysia({ name: "library.errors" })
  .error({ LIBRARY: LibraryError })
  .onError({ as: "scoped" }, ({ code, error, status }) => {
    if (code !== "LIBRARY") {
      return undefined;
    }
    return status(LIBRARY_ERROR_STATUS[error.reason], {
      message: error.reason,
    } satisfies TErrorBody);
  });

export function createLibraryModule(onItemDeleted: (slug: string) => Promise<void>) {
  const wiredLibrary: ILibrary = { ...library, onItemDeleted };
  return new Elysia({ name: "library" })
    .use(createItemController(wiredLibrary))
    .use(createFileController(wiredLibrary))
    .use(createVideoController(wiredLibrary))
    .use(createTopicController(wiredLibrary))
    .use(createAnnotationController(wiredLibrary))
    .use(createCardController(wiredLibrary))
    .use(createDashboardController(wiredLibrary));
}

export const libraryReader: ILibraryReader = createReader(library);
