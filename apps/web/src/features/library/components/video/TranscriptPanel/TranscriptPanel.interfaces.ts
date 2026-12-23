import type { TItemVideo, TVideoSubtitleCue } from "@/api/videos/videos.types.ts";
import type { ILoopRange } from "@/features/library/components/video/TranscriptControls/TranscriptControls.interfaces.ts";

export interface ITranscriptPanelProps {
  videos: TItemVideo[];
  activeFileName: string;
  cues: TVideoSubtitleCue[];
  activeCueIndex: number;
  filterText: string;
  isAutoScroll: boolean;
  playbackRate: number;
  loopRange: ILoopRange;
  isLoading: boolean;
  error: Error | null;
  isBookmarking: boolean;
  onSelectVideo: (fileName: string) => void;
  onFilterChange: (value: string) => void;
  onRateChange: (rate: number) => void;
  onToggleLoop: () => void;
  onClearLoop: () => void;
  onBookmark: () => void;
  onSeek: (startSeconds: number) => void;
  onBookmarkCue: (cue: TVideoSubtitleCue) => void;
  onAskAiCue: (cue: TVideoSubtitleCue) => void;
  onPauseAutoScroll: () => void;
  onResumeAutoScroll: () => void;
  onRetry: () => void;
}
