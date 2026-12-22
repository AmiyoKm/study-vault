import type { UIMessage } from "ai";

import type { IChatActivityProps } from "@/features/chat/components/message/ChatActivity/ChatActivity.interfaces.ts";

export interface IChatMessageProps {
  message: UIMessage;
  sources: ReadonlySet<string>;
  isActive: boolean;
}

export interface IMessageBlock {
  id: string;
  text: string;
  activity: IChatActivityProps | null;
}
