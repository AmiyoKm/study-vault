import type { TChatModel } from "@/api/chat/chat.types.ts";

export interface IModelSelectProps {
  value: TChatModel;
  onChange: (value: TChatModel) => void;
}
