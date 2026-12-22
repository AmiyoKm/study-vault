export interface IChapterFrameState {
  chapter: Document | null;
  attempt: number;
  hasFailed: boolean;
  handleLoad: (loaded: Document | null) => void;
  retry: () => void;
}
