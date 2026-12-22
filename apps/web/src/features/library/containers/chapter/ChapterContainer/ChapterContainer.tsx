import { useId } from "react";

import { NotFound } from "@/components/feedback/NotFound/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import { ChapterStage } from "@/features/library/components/chapter/ChapterStage/index.ts";
import { ActionsContainer } from "@/features/library/containers/chapter/ActionsContainer/index.ts";
import { useChapterView } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.helpers.ts";
import { isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const outlineId = useId();
  const view = useChapterView();
  const { data: item, error, isFetching } = view.query;
  const { frame, reading, slug } = view;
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
              isOutlineOpen={reading.isOutlineOpen}
              outlineId={outlineId}
              isChatOpen={view.isChatOpen}
              onOutlineToggle={reading.toggleOutline}
              onChatToggle={view.toggleChat}
            />
          )
        }
      />
      <ChapterStage
        outlineId={outlineId}
        readPercent={view.displayReadPercent}
        showProgressBar={item !== undefined && view.displayReadPercent > 0}
        headings={reading.headings}
        activeAnchor={reading.activeAnchor}
        isOutlineOpen={reading.isOutlineOpen}
        onSelectHeading={reading.handleSelectHeading}
        onCloseOutline={reading.closeOutline}
      >
        <ChapterBody error={view.bodyError} isFetching={isFetching} onRetry={view.handleRetry}>
          {item && !frame.hasFailed && (
            <ChatLayout
              chat={<ChatContainer key={slug} slug={slug} chapter={frame.chapter} />}
              isOpen={view.isChatOpen}
              onClose={view.closeChat}
            >
              <ChapterFrame
                key={`${slug}:${frame.attempt}`}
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
