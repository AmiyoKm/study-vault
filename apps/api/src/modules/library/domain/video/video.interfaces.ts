import type { ISubtitle } from "#api/modules/library/domain/subtitle/subtitle.interfaces";

export interface IVideoRange {
  offset: number;
  length: number;
}

export interface IVideoReadOptions {
  range: Headers | null;
  ifRange: string | null;
  ifNoneMatch: string | null;
}

export interface IStoredVideo {
  body: ReadableStream | null;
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
  itemTopic: string;
  isWatched: boolean;
}

export interface IVideoListRequest {
  page: number;
  pageSize: number;
  q?: string | undefined;
}

export interface IVideoPageRequest {
  page: number;
  pageSize: number;
  terms: string[];
  expression: string;
}

export interface IVideoPage {
  videos: IVideo[];
  page: number;
  pageSize: number;
  total: number;
}

export interface IVideoSubtitleCue {
  startSeconds: number;
  text: string;
}

export interface IVideoSubtitles {
  fileName: string;
  title: string;
  cues: IVideoSubtitleCue[];
}

export interface IItemVideo {
  fileName: string;
  title: string;
  position: number;
  resumeSeconds: number;
  isWatched: boolean;
  hasSubtitles: boolean;
}

export interface IVideoRepository {
  findPage: (request: IVideoPageRequest) => Promise<IVideoPage>;
  findByItemSlug: (slug: string) => Promise<IItemVideo[] | null>;
  findSubtitles: (name: string) => Promise<IVideoSubtitles | null>;
  saveProgress: (name: string, progress: IVideoProgress, isNearEnd: boolean) => Promise<boolean>;
  findNames: (slug: string) => Promise<string[]>;
  isUsedElsewhere: (slug: string, names: string[]) => Promise<boolean>;
  replaceSubtitles: (name: string, subtitles: ISubtitle[]) => Promise<void>;
}
