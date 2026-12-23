import type { IAnnotationRepository } from "#api/modules/library/domain/annotation/annotation.interfaces";
import type {
  ICardRepository,
  ICardScheduler,
} from "#api/modules/library/domain/card/card.interfaces";
import type {
  IChapterParser,
  IChapterRepository,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import type { IDashboardRepository } from "#api/modules/library/domain/dashboard/dashboard.interfaces";
import type { IFileStorage } from "#api/modules/library/domain/file/file.interfaces";
import type { IItemRepository } from "#api/modules/library/domain/item/item.interfaces";
import type { ISearchRepository } from "#api/modules/library/domain/search/search.interfaces";
import type { ITopicRepository } from "#api/modules/library/domain/topic/topic.interfaces";
import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";

export interface ILibrary {
  items: IItemRepository;
  videos: IVideoRepository;
  topics: ITopicRepository;
  annotations: IAnnotationRepository;
  cards: ICardRepository;
  scheduler: ICardScheduler;
  search: ISearchRepository;
  files: IFileStorage;
  chapters: IChapterRepository;
  dashboard: IDashboardRepository;
  parser: IChapterParser;
  onItemDeleted?: ((slug: string) => Promise<void>) | undefined;
}

export interface ISaveItemDependencies {
  items: Pick<IItemRepository, "findBySlug" | "save">;
  videos: Pick<IVideoRepository, "findNames" | "isUsedElsewhere">;
  files: Pick<IFileStorage, "putChapter" | "removeVideos">;
  parser: IChapterParser;
}

export interface IDeleteItemDependencies {
  items: Pick<IItemRepository, "findBySlug" | "remove">;
  videos: Pick<IVideoRepository, "findNames">;
  files: Pick<IFileStorage, "removeChapter" | "removeVideos">;
  onItemDeleted?: ILibrary["onItemDeleted"];
}
