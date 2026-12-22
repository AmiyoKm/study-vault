import type { ITopic } from "@/api/topics/topics.interfaces.ts";

export interface IIconContainerProps {
  topic: ITopic;
  onClose: () => void;
}
