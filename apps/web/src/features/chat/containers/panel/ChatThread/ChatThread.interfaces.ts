import type { UIMessage } from "ai";

import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IChatThreadProps {
  slug: string;
  initialMessages: UIMessage[];
  chapter: Document | null;
  draft: string;
  model: TChatModel;
  onDraftChange: (draft: string) => void;
  onModelChange: (model: TChatModel) => void;
}
