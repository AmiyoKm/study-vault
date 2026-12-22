import { useLocation, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { useVisitItem } from "@/api/items/items.mutations.ts";
import { useItem } from "@/api/items/items.queries.ts";
import { useSaveVideoProgress } from "@/api/videos/videos.mutations.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import { ActionsContainer } from "@/features/library/containers/chapter/ActionsContainer/index.ts";
import { NotFoundContainer } from "@/features/library/containers/chapter/NotFoundContainer/index.ts";
import { isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const [chapter, setChapter] = useState<Document | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const { data: item, error, isFetching, refetch } = useItem(slug);
  const { mutate: visit } = useVisitItem();
  const { mutate: saveProgress } = useSaveVideoProgress();

  if (isNotFound(error)) {
    return <NotFoundContainer />;
  }

  const title = item?.title ?? "";

  function handleLoad(loaded: Document | null) {
    setChapter(loaded);
    visit(slug);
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
        <ChapterBody error={error} isFetching={isFetching} onRetry={() => void refetch()}>
          {item && (
            <ChatLayout
              chat={<ChatContainer slug={slug} chapter={chapter} />}
              isOpen={isChatOpen}
              onClose={closeChat}
            >
              <ChapterFrame
                slug={slug}
                title={title}
                hash={hash}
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
