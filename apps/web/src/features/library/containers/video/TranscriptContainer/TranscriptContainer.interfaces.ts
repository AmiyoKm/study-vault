import type { TItemVideo } from "@/api/videos/videos.types.ts";

export interface ITranscriptContainerProps {
  slug: string;
  chapter: Document | null;
  videos: TItemVideo[];
  playbackRate: number;
  onRateChange: (rate: number) => void;
  onOpenNotes: () => void;
  onOpenChat: () => void;
}
