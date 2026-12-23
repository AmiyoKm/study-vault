import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { NotesPanelContainer } from "@/features/library/containers/annotation/NotesPanelContainer/index.ts";
import { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";
import type { IChapterSidePanelProps } from "@/features/library/containers/chapter/ChapterSidePanel/ChapterSidePanel.interfaces.ts";
import { TranscriptContainer } from "@/features/library/containers/video/TranscriptContainer/index.ts";

export function ChapterSidePanel({
  activePanel,
  slug,
  chapter,
  videos,
  playbackRate,
  notesPanelProps,
  onRateChange,
  onOpenNotes,
  onOpenChat,
}: IChapterSidePanelProps) {
  return (
    <>
      {activePanel === EChapterPanel.NOTES && (
        <NotesPanelContainer key={slug} {...notesPanelProps} />
      )}
      {activePanel === EChapterPanel.TRANSCRIPT && (
        <TranscriptContainer
          key={slug}
          slug={slug}
          chapter={chapter}
          videos={videos}
          playbackRate={playbackRate}
          onRateChange={onRateChange}
          onOpenNotes={onOpenNotes}
          onOpenChat={onOpenChat}
        />
      )}
      {activePanel === EChapterPanel.CHAT && (
        <ChatContainer key={slug} slug={slug} chapter={chapter} />
      )}
    </>
  );
}
