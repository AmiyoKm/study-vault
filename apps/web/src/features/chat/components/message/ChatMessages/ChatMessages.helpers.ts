import type { UIMessage } from "ai";

import { toBlocks } from "@/features/chat/components/message/ChatMessage/ChatMessage.helpers.ts";

export function isWaiting(messages: UIMessage[]): boolean {
  const last = messages.at(-1);
  return last === undefined || last.role === "user" || toBlocks(last, true).length === 0;
}
