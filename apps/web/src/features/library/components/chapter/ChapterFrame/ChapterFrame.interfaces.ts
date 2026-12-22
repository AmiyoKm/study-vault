import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

export interface IChapterFrameProps extends IVideoTarget {
  slug: string;
  title: string;
  hash: string;
  onLoad: (chapter: Document | null) => void;
  onVideoProgress: (progress: IVideoProgress) => void;
}

export interface IChapterLook {
  query: string;
  diagramFilter: string;
}
