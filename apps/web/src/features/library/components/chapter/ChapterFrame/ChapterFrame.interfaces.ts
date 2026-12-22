import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

export interface IChapterFrameProps extends IVideoTarget {
  slug: string;
  title: string;
  hash: string;
  navigationKey: string;
  onLoad: (chapter: Document | null) => void;
  onVideoProgress: (progress: IVideoProgress) => void;
}

export interface IChapterLook {
  query: string;
  diagramFilter: string;
}

export interface IChapterDocumentLike {
  contentType: string;
  body: { childElementCount: number } | null;
}

export interface IScrollableElement {
  id: string;
  scrollIntoView: (options?: ScrollIntoViewOptions) => void;
}

export interface ISectionLookupDocument {
  querySelectorAll: (selector: string) => Iterable<IScrollableElement>;
}

export interface IVideoElementLike {
  currentSrc: string;
  src: string;
  currentTime: number;
  duration: number;
  paused: boolean;
  addEventListener: (type: "pause" | "timeupdate", listener: () => void) => void;
  scrollIntoView: (options?: ScrollIntoViewOptions) => void;
}

export interface IVideoDocumentLike {
  defaultView: {
    addEventListener: (type: "pagehide", listener: () => void) => void;
  } | null;
  querySelectorAll: (selector: "video") => Iterable<IVideoElementLike>;
}

export interface IMediaRuleLike {
  media: { mediaText: string };
}

export interface IThemeDocumentLike {
  styleSheets: Iterable<{ href: string | null; cssRules: Iterable<object> }>;
  querySelector: (selector: string) => unknown;
  querySelectorAll: (selector: string) => Iterable<{ style: { filter: string } }>;
  defaultView: {
    matchMedia: (query: string) => {
      matches: boolean;
      addEventListener: (type: "change", listener: () => void) => void;
    };
    location: { reload: () => void };
  } | null;
}
