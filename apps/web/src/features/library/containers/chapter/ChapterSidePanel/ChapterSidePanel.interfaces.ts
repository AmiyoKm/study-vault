import type { TItemVideo } from "@/api/videos/videos.types.ts";
import type { INotesPanelContainerProps } from "@/features/library/containers/annotation/NotesPanelContainer/NotesPanelContainer.interfaces.ts";
import type { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";

export interface IChapterSidePanelProps {
  activePanel: EChapterPanel | null;
  slug: string;
  chapter: Document | null;
  videos: TItemVideo[];
  playbackRate: number;
  notesPanelProps: INotesPanelContainerProps;
  onRateChange: (rate: number) => void;
  onOpenNotes: () => void;
  onOpenChat: () => void;
}
