import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IChatContainerProps {
  slug: string;
  chapter: Document | null;
}

export interface IComposer {
  draft: string;
  model: TChatModel;
  changeDraft: (draft: string) => void;
  changeModel: (model: TChatModel) => void;
}
