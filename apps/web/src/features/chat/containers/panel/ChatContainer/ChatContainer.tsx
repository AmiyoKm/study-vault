import { useChatMessages } from "@/api/chat/chat.queries.ts";
import { LoadError } from "@/components/feedback/LoadError/index.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { IChatContainerProps } from "@/features/chat/containers/panel/ChatContainer/ChatContainer.interfaces.ts";
import { ChatThread } from "@/features/chat/containers/panel/ChatThread/index.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";

export function ChatContainer({
  slug,
  chapter,
  draft,
  model,
  onDraftChange,
  onModelChange,
}: IChatContainerProps) {
  const { data: messages, error, isFetching, refetch } = useChatMessages(slug);
  if (error) {
    return (
      <div className="p-4">
        <LoadError
          title="Could not load the chat"
          message={apiErrorMessage(error)}
          isRetrying={isFetching}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }
  if (!messages) {
    return (
      <div className="flex size-full items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return (
    <ChatThread
      key={slug}
      slug={slug}
      initialMessages={messages}
      chapter={chapter}
      draft={draft}
      model={model}
      onDraftChange={onDraftChange}
      onModelChange={onModelChange}
    />
  );
}
