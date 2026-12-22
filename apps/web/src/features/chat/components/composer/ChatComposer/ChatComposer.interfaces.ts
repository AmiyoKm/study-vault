import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IChatComposerProps {
  model: TChatModel;
  isBusy: boolean;
  isDisabled: boolean;
  onModelChange: (model: TChatModel) => void;
  onSend: (question: string) => void;
  onStop: () => void;
}
