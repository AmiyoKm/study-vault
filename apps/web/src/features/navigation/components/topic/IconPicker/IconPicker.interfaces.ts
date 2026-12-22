import type { ITopic } from "@/api/topics/topics.interfaces.ts";
import type { TTopicIcon } from "@/api/topics/topics.types.ts";

export interface IIconPickerProps {
  topic: ITopic;
  error: string | null;
  isBusy: boolean;
  onPick: (icon: TTopicIcon) => void;
  onClose: () => void;
}
