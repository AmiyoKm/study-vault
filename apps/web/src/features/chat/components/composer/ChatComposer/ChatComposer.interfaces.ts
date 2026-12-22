import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface ISendKeyEvent {
  key: string;
  shiftKey: boolean;
  isComposing: boolean;
}

export interface IChatComposerProps {
  draft: string;
  model: TChatModel;
  isBusy: boolean;
  isDisabled: boolean;
  onDraftChange: (draft: string) => void;
  onModelChange: (model: TChatModel) => void;
  onSend: (question: string) => void;
  onStop: () => void;
}
