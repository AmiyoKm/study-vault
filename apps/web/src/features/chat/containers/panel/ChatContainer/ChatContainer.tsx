import { useChatMessages } from "@/api/chat/chat.queries.ts";
import { Spinner } from "@/components/ui/spinner.tsx";
import type { IChatContainerProps } from "@/features/chat/containers/panel/ChatContainer/ChatContainer.interfaces.ts";
import { ChatThread } from "@/features/chat/containers/panel/ChatThread/index.ts";

export function ChatContainer({ slug, chapter }: IChatContainerProps) {
  const { data: messages } = useChatMessages(slug);
  if (!messages) {
    return (
      <div className="flex size-full items-center justify-center">
        <Spinner />
      </div>
    );
  }
  return <ChatThread key={slug} slug={slug} initialMessages={messages} chapter={chapter} />;
}
