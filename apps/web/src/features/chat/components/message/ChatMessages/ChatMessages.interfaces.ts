import type { UIMessage } from "ai";

export interface IChatMessagesProps {
  messages: UIMessage[];
  isBusy: boolean;
}
