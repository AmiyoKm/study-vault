import type { ITranscriptPanelProps } from "@/features/library/components/video/TranscriptPanel/TranscriptPanel.interfaces.ts";

export interface ITranscriptCueListProps
  extends Pick<
    ITranscriptPanelProps,
    | "cues"
    | "activeCueIndex"
    | "filterText"
    | "isLoading"
    | "error"
    | "isBookmarking"
    | "onSeek"
    | "onBookmarkCue"
    | "onAskAiCue"
    | "onPauseAutoScroll"
    | "onRetry"
  > {
  activeCueRef: React.RefObject<HTMLDivElement | null>;
}
