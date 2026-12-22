import type {
  IChapterParser,
  IChapterRepository,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import type { IDashboardRepository } from "#api/modules/library/domain/dashboard/dashboard.interfaces";
import type { IFileStorage } from "#api/modules/library/domain/file/file.interfaces";
import type { IItemRepository } from "#api/modules/library/domain/item/item.interfaces";
import type { ISearchRepository } from "#api/modules/library/domain/search/search.interfaces";
import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";

export interface ILibrary {
  items: IItemRepository;
  videos: IVideoRepository;
  search: ISearchRepository;
  files: IFileStorage;
  chapters: IChapterRepository;
  dashboard: IDashboardRepository;
  parser: IChapterParser;
}
