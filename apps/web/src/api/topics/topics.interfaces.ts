import type { TTopicIcon } from "@/api/topics/topics.types.ts";

export interface ITopic {
  name: string;
  icon: TTopicIcon | null;
}

export interface ITopicIconChange {
  name: string;
  icon: TTopicIcon;
}
