import type { IStoredVideo } from "#api/modules/library/domain/video/video.interfaces";

export interface IFileUpload {
  slug: string;
  name: string;
  size: number;
  body: ReadableStream | null;
}

export interface IFileStorage {
  putChapter: (slug: string, html: string) => Promise<void>;
  putVideo: (name: string, body: ReadableStream) => Promise<void>;
  readChapter: (slug: string) => Promise<ReadableStream>;
  readVideo: (name: string, range: Headers | null) => Promise<IStoredVideo>;
  removeChapter: (slug: string) => Promise<void>;
  removeVideos: (names: string[]) => Promise<void>;
}
