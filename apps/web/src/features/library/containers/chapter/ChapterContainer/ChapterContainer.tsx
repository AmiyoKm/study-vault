import { useLocation, useParams, useSearch } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";

import { CHAT_MODELS } from "@/api/chat/chat.constants.ts";
import type { TChatModel } from "@/api/chat/chat.types.ts";
import { useVisitItem } from "@/api/items/items.mutations.ts";
import { useItem } from "@/api/items/items.queries.ts";
import { useSaveVideoProgress } from "@/api/videos/videos.mutations.ts";
import { NotFound } from "@/components/feedback/NotFound/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { isChapterDocument } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import { ActionsContainer } from "@/features/library/containers/chapter/ActionsContainer/index.ts";
import { ApiError, isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const [chapter, setChapter] = useState<Document | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [failedSlug, setFailedSlug] = useState<string | null>(null);
  const [frameAttempt, setFrameAttempt] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [models, setModels] = useState<Record<string, TChatModel>>({});
  const visitedSlug = useRef<string | null>(null);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const navigationKey = useLocation({ select: (location) => location.state.key ?? "" });
  const { data: item, error, isFetching, refetch } = useItem(slug);
  const { mutate: visit } = useVisitItem();
  const { mutate: saveProgress } = useSaveVideoProgress();

  if (isNotFound(error)) {
    return <NotFound />;
  }

  const title = item?.title ?? "";
  const draft = drafts[slug] ?? "";
  const model = models[slug] ?? CHAT_MODELS[0].value;
  const hasFrameError = failedSlug === slug;
  const frameError = hasFrameError && new ApiError({ status: null, value: null });
  const bodyError = error ?? (frameError || null);

  function handleLoad(loaded: Document | null) {
    if (!isChapterDocument(loaded)) {
      setChapter(null);
      setFailedSlug(slug);
      return;
    }
    setFailedSlug(null);
    setChapter(loaded);
    if (visitedSlug.current !== slug) {
      visitedSlug.current = slug;
      visit(slug);
    }
  }

  function handleRetry() {
    if (!hasFrameError) {
      void refetch();
      return;
    }
    setFailedSlug(null);
    setFrameAttempt((attempt) => attempt + 1);
  }

  function handleDraftChange(nextDraft: string) {
    setDrafts((previous) => ({ ...previous, [slug]: nextDraft }));
  }

  function handleModelChange(nextModel: TChatModel) {
    setModels((previous) => ({ ...previous, [slug]: nextModel }));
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
          {item && !hasFrameError && (
            <ChatLayout
              chat={
                <ChatContainer
                  slug={slug}
                  chapter={chapter}
                  draft={draft}
                  model={model}
                  onDraftChange={handleDraftChange}
                  onModelChange={handleModelChange}
                />
              }
              isOpen={isChatOpen}
              onClose={closeChat}
            >
              <ChapterFrame
                key={`${slug}:${frameAttempt}`}
                slug={slug}
                title={title}
                hash={hash}
                navigationKey={navigationKey}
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
