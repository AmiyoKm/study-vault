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
