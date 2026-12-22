export interface IChapterHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface IReadProgress {
  lastAnchor: string;
  readPercent: number;
}

export interface IInitialAnchorInput {
  hash: string;
  video?: string | undefined;
  resumeAnchor: string;
}

export interface IHeadingElementLike {
  id: string;
  tagName: string;
  textContent: string | null;
}

export interface IHeadingDocumentLike {
  querySelectorAll: (selector: string) => Iterable<IHeadingElementLike>;
}

export interface IMeasuredHeadingLike {
  id: string;
  getBoundingClientRect: () => { top: number };
}

export interface IScrollEventOptions {
  passive: boolean;
}

export interface IReadingDocumentLike {
  documentElement: { scrollHeight: number; scrollTop: number } | null;
  body: { scrollHeight: number; scrollTop: number } | null;
  defaultView: {
    innerHeight: number;
    scrollY: number;
    addEventListener?: (type: "pagehide", listener: () => void) => void;
    removeEventListener?: (type: "pagehide", listener: () => void) => void;
  } | null;
  addEventListener?: (type: "scroll", listener: () => void, options?: IScrollEventOptions) => void;
  removeEventListener?: (type: "scroll", listener: () => void) => void;
  querySelectorAll: (selector: string) => Iterable<IMeasuredHeadingLike>;
}

export interface IReadingTrackerOptions {
  initialAnchor: string;
  initialPercent: number;
  maxAnchorLength?: number | undefined;
  debounceMs?: number | undefined;
  schedule?: ((callback: () => void) => () => void) | undefined;
  scheduleFrame?: ((callback: () => void) => () => void) | undefined;
  onActiveAnchor: (anchor: string) => void;
  onProgress: (progress: IReadProgress) => void;
}

export interface IChapterOutlineProps {
  id: string;
  headings: IChapterHeading[];
  activeAnchor: string;
  isOpen: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
}
