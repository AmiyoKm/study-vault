import { useItemVideos } from "@/api/videos/videos.queries.ts";
import { NotFound } from "@/components/feedback/NotFound/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { ChapterPanel } from "@/features/library/components/chapter/ChapterPanel/index.ts";
import { ChapterStage } from "@/features/library/components/chapter/ChapterStage/index.ts";
import { useChapterAnnotations } from "@/features/library/containers/annotation/NotesPanelContainer/NotesPanelContainer.helpers.ts";
import { ActionsContainer } from "@/features/library/containers/chapter/ActionsContainer/index.ts";
import { PANEL_TITLE } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.constants.ts";
import type { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";
import { useChapterView } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.helpers.ts";
import { ChapterSidePanel } from "@/features/library/containers/chapter/ChapterSidePanel/index.ts";
import { useChapterVideoPlayback } from "@/features/library/containers/video/TranscriptContainer/TranscriptContainer.helpers.ts";
import { isNotFound } from "@/shared/http/http.helpers.ts";

function resolvePanelTitle(panel: EChapterPanel | null): string {
  if (panel === null) {
    return "Ask AI";
  }
  return PANEL_TITLE[panel];
}

function useChapterWorkspace() {
  const view = useChapterView();
  const { frame, slug } = view;
  const videos = useItemVideos(slug).data?.videos ?? [];
  const playback = useChapterVideoPlayback(frame.chapter);
  const notes = useChapterAnnotations({
    slug,
    chapter: frame.chapter,
    frameRef: view.frameRef,
    onOpenNotes: view.openNotes,
    onOpenChat: view.openChat,
  });
  return { view, videos, playback, notes };
}

export function ChapterContainer() {
  const { view, videos, playback, notes } = useChapterWorkspace();
  const { data: item, error, isFetching } = view.query;
  const { frame, reading, slug, activePanel, outlineId } = view;
  if (isNotFound(error)) {
    return <NotFound />;
  }
  const title = item?.title ?? "";
  return (
    <div className="flex h-dvh flex-col">
      <title>{title || "Library"}</title>
      <PageBar
        title={title}
        action={
          item && (
            <ActionsContainer
              key={slug}
              item={item}
              hasHeadings={reading.headings.length > 0}
              hasVideos={videos.length > 0}
              isOutlineOpen={reading.isOutlineOpen}
              outlineId={outlineId}
              activePanel={activePanel}
              onOutlineToggle={reading.toggleOutline}
              onPanelToggle={view.togglePanel}
            />
          )
        }
      />
      <ChapterStage {...view.stageProps}>
        <ChapterBody error={view.bodyError} isFetching={isFetching} onRetry={view.handleRetry}>
          {item && !frame.hasFailed && (
            <ChatLayout
              title={resolvePanelTitle(activePanel)}
              isOpen={activePanel !== null}
              onClose={view.closePanel}
              chat={
                <ChapterSidePanel
                  activePanel={activePanel}
                  slug={slug}
                  chapter={frame.chapter}
                  videos={videos}
                  playbackRate={playback.playbackRate}
                  notesPanelProps={notes.panelProps}
                  onRateChange={playback.handleRateChange}
                  onOpenNotes={view.openNotes}
                  onOpenChat={view.openChat}
                />
              }
            >
              <ChapterPanel
                {...notes.frameProps}
                frameKey={`${slug}:${frame.attempt}`}
                frameRef={view.frameRef}
                slug={slug}
                title={title}
                onLoad={view.handleFrameLoad}
              />
            </ChatLayout>
          )}
        </ChapterBody>
      </ChapterStage>
    </div>
  );
}
