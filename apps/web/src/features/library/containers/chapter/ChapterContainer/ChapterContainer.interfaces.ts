import type { IReadProgress } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";
import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

export interface IChapterFrameState {
  chapter: Document | null;
  attempt: number;
  hasFailed: boolean;
  handleLoad: (loaded: Document | null) => void;
  retry: () => void;
}

export interface IChapterSyncParams extends IVideoTarget {
  slug: string;
  hash: string;
  navigationCount: number;
  lastAnchor: string;
  readPercent: number;
  onProgress: (progress: IReadProgress) => void;
  onAnchor: (anchor: string) => void;
}

export interface ILoadDocumentOptions extends IVideoTarget {
  hash: string;
  lastAnchor: string;
  onVideoProgress: (progress: IVideoProgress) => void;
  markDarkAtLoad: (isDark: boolean) => void;
}
