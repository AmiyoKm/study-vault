import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { readSources } from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";
import { ChatMessage } from "@/features/chat/components/message/ChatMessage/index.ts";
import { isWaiting } from "@/features/chat/components/message/ChatMessages/ChatMessages.helpers.ts";
import type { IChatMessagesProps } from "@/features/chat/components/message/ChatMessages/ChatMessages.interfaces.ts";

export function ChatMessages({ messages, isBusy }: IChatMessagesProps) {
  const lastId = messages.at(-1)?.id;
  const sources = readSources(messages);
  return (
    <MessageScrollerProvider autoScroll={true}>
      <MessageScroller className="flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent aria-busy={isBusy} className="p-4">
            {messages.map((message) => (
              <MessageScrollerItem
                key={message.id}
                messageId={message.id}
                scrollAnchor={message.role === "user"}
              >
                <ChatMessage
                  message={message}
                  sources={sources}
                  isActive={isBusy && message.id === lastId}
                />
              </MessageScrollerItem>
            ))}
            {isBusy && isWaiting(messages) && <Spinner />}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
