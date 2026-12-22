import type {
  IChapter,
  IChapterSection,
  ISectionHeading,
} from "#api/modules/library/domain/chapter.interfaces";
import type { IStoredVideo } from "#api/modules/library/domain/file.interfaces";
import type {
  IItem,
  IItemChanges,
  IItemFacets,
  IItemPageRequest,
  IItemResult,
  IItemSelection,
} from "#api/modules/library/domain/item.interfaces";
import type { ISearchMatch } from "#api/modules/library/domain/search.interfaces";
import type { ISubtitle } from "#api/modules/library/domain/subtitle.interfaces";

export interface IItemRecord {
  slug: string;
  title: string;
  topic: string;
  day: number | null;
  labels: string[] | undefined;
  sections: IChapterSection[];
  videoNames: string[];
}

export interface IItemRepository {
  findPage: (request: IItemPageRequest) => Promise<IItem[]>;
  count: (selection: IItemSelection) => Promise<number>;
  findBySlug: (slug: string) => Promise<IItem | undefined>;
  findFacets: () => Promise<IItemFacets>;
  save: (record: IItemRecord) => Promise<void>;
  update: (slug: string, changes: IItemChanges) => Promise<void>;
  remove: (slug: string) => Promise<void>;
}

export interface IVideoRepository {
  findNames: (slug: string) => Promise<string[]>;
  isUsedElsewhere: (slug: string, names: string[]) => Promise<boolean>;
  replaceSubtitles: (name: string, subtitles: ISubtitle[]) => Promise<void>;
}

export interface ISearchRepository {
  findMatches: (expression: string, itemIds: number[]) => Promise<Map<number, ISearchMatch[]>>;
  findSections: (itemId: number) => Promise<ISectionHeading[]>;
  findSection: (slug: string, anchor: string) => Promise<IChapterSection | undefined>;
}

export interface IFileStorage {
  putChapter: (slug: string, html: string) => Promise<void>;
  putVideo: (name: string, body: ReadableStream) => Promise<void>;
  readChapter: (slug: string) => Promise<ReadableStream>;
  readVideo: (name: string, range: Headers | null) => Promise<IStoredVideo>;
  removeChapter: (slug: string) => Promise<void>;
  removeVideos: (names: string[]) => Promise<void>;
}

export interface IChapterParser {
  parse: (html: File) => Promise<IChapter>;
}

export interface ILibrary {
  items: IItemRepository;
  videos: IVideoRepository;
  search: ISearchRepository;
  files: IFileStorage;
  parser: IChapterParser;
}

export interface IItemOutline extends IItem {
  sections: ISectionHeading[];
}

export interface ILibraryReader {
  readOutline: (slug: string) => Promise<IItemOutline>;
  readSection: (slug: string, anchor: string) => Promise<IChapterSection | undefined>;
  searchItems: (query: string, limit: number) => Promise<IItemResult[]>;
}
