import type { ISubtitle } from "#api/modules/library/domain/subtitle/subtitle.interfaces";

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

export interface IVideoProgress {
  resumeSeconds: number;
  durationSeconds: number;
}

export interface IVideo extends IVideoProgress {
  fileName: string;
  title: string;
  itemSlug: string;
  itemTitle: string;
  isWatched: boolean;
}

export interface IVideoPageRequest {
  page: number;
  pageSize: number;
}

export interface IVideoPage extends IVideoPageRequest {
  videos: IVideo[];
  total: number;
}

export interface IVideoRepository {
  findPage: (request: IVideoPageRequest) => Promise<IVideoPage>;
  saveProgress: (name: string, progress: IVideoProgress, isNearEnd: boolean) => Promise<boolean>;
  findNames: (slug: string) => Promise<string[]>;
  isUsedElsewhere: (slug: string, names: string[]) => Promise<boolean>;
  replaceSubtitles: (name: string, subtitles: ISubtitle[]) => Promise<void>;
}
