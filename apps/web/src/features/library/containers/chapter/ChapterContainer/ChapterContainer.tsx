import { Link, useLocation, useParams, useSearch } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import { useCallback, useState } from "react";

import { useItem } from "@/api/items/items.queries.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { ChatLayout } from "@/features/chat/components/panel/ChatLayout/index.ts";
import { ChatContainer } from "@/features/chat/containers/panel/ChatContainer/index.ts";
import { ChapterActions } from "@/features/library/components/chapter/ChapterActions/index.ts";
import { ChapterBody } from "@/features/library/components/chapter/ChapterBody/index.ts";
import { ChapterFrame } from "@/features/library/components/chapter/ChapterFrame/index.ts";
import { EChapterDialog } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";
import { DeleteContainer } from "@/features/library/containers/chapter/DeleteContainer/index.ts";
import { NotFoundContainer } from "@/features/library/containers/chapter/NotFoundContainer/index.ts";
import { EditContainer } from "@/features/library/containers/item-form/EditContainer/index.ts";
import { isNotFound } from "@/shared/http/http.helpers.ts";

export function ChapterContainer() {
  const [dialog, setDialog] = useState<EChapterDialog | null>(null);
  const [chapter, setChapter] = useState<Document | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const { data: item, error, isFetching, refetch } = useItem(slug);

  if (isNotFound(error)) {
    return <NotFoundContainer />;
  }

  const title = item?.title ?? "";

  return (
    <div className="flex h-dvh flex-col">
      <title>{title || "Library"}</title>
      <PageBar
        title={title}
        start={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Library"
            nativeButton={false}
            render={<Link to="/" />}
          >
            <ArrowLeftIcon />
          </Button>
        }
        end={
          item && (
            <ChapterActions
              isChatOpen={isChatOpen}
              onChatToggle={() => setIsChatOpen(!isChatOpen)}
              onEdit={() => setDialog(EChapterDialog.EDIT)}
              onDelete={() => setDialog(EChapterDialog.DELETE)}
            />
          )
        }
      />
      <main className="min-h-0 flex-1">
        <ChapterBody error={error} isFetching={isFetching} onRetry={() => void refetch()}>
          {item && (
            <ChatLayout
              chat={<ChatContainer slug={slug} chapter={chapter} />}
              isOpen={isChatOpen}
              onClose={closeChat}
            >
              <ChapterFrame slug={slug} title={title} hash={hash} {...target} onLoad={setChapter} />
            </ChatLayout>
          )}
        </ChapterBody>
      </main>
      {item && dialog === EChapterDialog.EDIT && (
        <EditContainer slug={slug} fields={item} onClose={() => setDialog(null)} />
      )}
      {item && dialog === EChapterDialog.DELETE && (
        <DeleteContainer slug={slug} title={title} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}
