import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IChatContainerProps {
  slug: string;
  chapter: Document | null;
  draft: string;
  model: TChatModel;
  onDraftChange: (draft: string) => void;
  onModelChange: (model: TChatModel) => void;
}
