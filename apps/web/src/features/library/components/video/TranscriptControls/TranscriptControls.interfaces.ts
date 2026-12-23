import type { TItemVideo } from "@/api/videos/videos.types.ts";

export interface ILoopRange {
  start: number | null;
  end: number | null;
}

export interface IVideoShortcutHandlers {
  onSeekDelta: (deltaSeconds: number) => void;
  onTogglePlay: () => void;
  onStepRate: (delta: number) => void;
}

export interface ITranscriptControlsProps {
  videos: TItemVideo[];
  activeFileName: string;
  playbackRate: number;
  loopRange: ILoopRange;
  isBookmarking: boolean;
  onSelectVideo: (fileName: string) => void;
  onRateChange: (rate: number) => void;
  onToggleLoop: () => void;
  onClearLoop: () => void;
  onBookmark: () => void;
}
