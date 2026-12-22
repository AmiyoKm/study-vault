import { useLocation, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { useItem } from "@/api/items/items.queries.ts";
import { useSaveVideoProgress } from "@/api/videos/videos.mutations.ts";
import { NotFound } from "@/components/feedback/NotFound/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import { ActionsContainer } from "@/features/library/containers/chapter/ActionsContainer/index.ts";
import {
  useChapterFrame,
  useNavigationCount,
} from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.helpers.ts";
import { ApiError, isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const navigationCount = useNavigationCount();
  const { data: item, error, isFetching, refetch } = useItem(slug);
  const { chapter, attempt, hasFailed, handleLoad, retry } = useChapterFrame(slug);
  const { mutate: saveProgress } = useSaveVideoProgress();

  if (isNotFound(error)) {
    return <NotFound />;
  }

  const title = item?.title ?? "";
  const frameError = hasFailed && new ApiError({ status: null, value: null });
  const bodyError = error ?? (frameError || null);

  function handleRetry() {
    if (!hasFailed) {
      void refetch();
      return;
    }
    retry();
  }

  return (
    <div className="flex h-dvh flex-col">
      <title>{title || "Library"}</title>
      <PageBar
        title={title}
        action={
          item && (
            <ActionsContainer
              item={item}
              isChatOpen={isChatOpen}
              onChatToggle={() => setIsChatOpen(!isChatOpen)}
            />
          )
        }
      />
      <div className="min-h-0 flex-1">
        <ChapterBody error={bodyError} isFetching={isFetching} onRetry={handleRetry}>
          {item && !hasFailed && (
            <ChatLayout
              chat={<ChatContainer key={slug} slug={slug} chapter={chapter} />}
              isOpen={isChatOpen}
              onClose={closeChat}
            >
              <ChapterFrame
                key={`${slug}:${attempt}`}
                slug={slug}
                title={title}
                hash={hash}
                navigationCount={navigationCount}
                {...target}
                onLoad={handleLoad}
                onVideoProgress={saveProgress}
              />
            </ChatLayout>
          )}
        </ChapterBody>
      </div>
    </div>
  );
}
