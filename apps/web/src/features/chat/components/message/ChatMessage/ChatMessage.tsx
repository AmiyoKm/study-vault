import { Bubble, BubbleContent } from "@/components/ui/bubble.tsx";
import { Message, MessageContent } from "@/components/ui/message.tsx";
import { ChatActivity } from "@/features/chat/components/message/ChatActivity/index.ts";
import { ChatMarkdown } from "@/features/chat/components/message/ChatMarkdown/index.ts";
import {
  readText,
  toBlocks,
} from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";
import type { IChatMessageProps } from "@/features/chat/components/message/ChatMessage/ChatMessage.interfaces.ts";

export function ChatMessage({ message, sources, isActive }: IChatMessageProps) {
  if (message.role === "user") {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble variant="muted">
            <BubbleContent className="whitespace-pre-wrap">{readText(message)}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }
  return (
    <Message>
      <MessageContent>
        {toBlocks(message, isActive).map(({ id, text, activity }) => (
          <Bubble key={id} variant="ghost">
            <BubbleContent>
              {activity && <ChatActivity {...activity} />}
              {text && <ChatMarkdown text={text} sources={sources} isStreaming={isActive} />}
            </BubbleContent>
          </Bubble>
        ))}
      </MessageContent>
    </Message>
  );
}
