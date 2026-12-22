import type { IItemRepository } from "#api/modules/library/domain/item/item.interfaces";
import type {
  IStoredVideo,
  IVideoReadOptions,
  IVideoRepository,
} from "#api/modules/library/domain/video/video.interfaces";

export interface IFileUpload {
  slug: string;
  name: string;
  size: number;
  body: ReadableStream | null;
}

export interface IFileBucket {
  put: (key: string, value: string | ReadableStream) => Promise<unknown>;
  get: (key: string, options?: R2GetOptions) => Promise<R2Object | R2ObjectBody | null>;
  head: (key: string) => Promise<R2Object | null>;
  delete: (keys: string | string[]) => Promise<void>;
}

export interface ISaveFileDependencies {
  items: Pick<IItemRepository, "findBySlug">;
  videos: Pick<IVideoRepository, "findNames" | "replaceSubtitles">;
  files: Pick<IFileStorage, "putVideo" | "removeVideos">;
}

export interface IFileStorage {
  putChapter: (slug: string, html: string) => Promise<void>;
  putVideo: (name: string, body: ReadableStream) => Promise<void>;
  readChapter: (slug: string) => Promise<ReadableStream>;
  readVideo: (name: string, options?: IVideoReadOptions) => Promise<IStoredVideo>;
  removeChapter: (slug: string) => Promise<void>;
  removeVideos: (names: string[]) => Promise<void>;
}
