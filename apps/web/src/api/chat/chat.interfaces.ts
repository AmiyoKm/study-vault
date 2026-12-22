import type { UIMessage } from "ai";

import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IChatTool {
  label: string;
  detailKey: string;
}

export interface IChatContext {
  model: TChatModel;
  anchor: string;
  selection: string;
}

export interface ISocketStatus {
  readyState: number;
  retryCount: number;
  addEventListener: (type: "open" | "close", listener: () => void) => void;
  removeEventListener: (type: "open" | "close", listener: () => void) => void;
}

export interface IChatSessionOptions {
  slug: string;
  initialMessages: UIMessage[];
  readContext: () => IChatContext;
}
