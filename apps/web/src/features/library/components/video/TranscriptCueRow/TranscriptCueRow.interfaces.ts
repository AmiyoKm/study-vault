import type { TVideoSubtitleCue } from "@/api/videos/videos.types.ts";

export interface ITranscriptCueRowProps {
  cue: TVideoSubtitleCue;
  isActive: boolean;
  isBookmarking: boolean;
  activeRef?: React.Ref<HTMLDivElement>;
  onSeek: (startSeconds: number) => void;
  onBookmarkCue: (cue: TVideoSubtitleCue) => void;
  onAskAiCue: (cue: TVideoSubtitleCue) => void;
}
