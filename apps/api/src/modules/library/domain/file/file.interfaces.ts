export interface IVideoRange {
  offset: number;
  length: number;
}

export interface IStoredVideo {
  body: ReadableStream;
  size: number;
  etag: string;
  range: IVideoRange | null;
}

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
