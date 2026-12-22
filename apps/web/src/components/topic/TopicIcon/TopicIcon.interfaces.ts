import type { TTopicIcon } from "@/api/topics/topics.types.ts";

export interface ITopicIconProps {
  topic: string;
  icon: TTopicIcon | null;
}
