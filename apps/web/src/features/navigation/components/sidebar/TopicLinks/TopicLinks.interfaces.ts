import type { ITopic } from "@/api/topics/topics.interfaces.ts";

export interface ITopicLinksProps {
  topics: ITopic[];
  activeTopic: string | undefined;
  onNavigate: () => void;
  onIconEdit: (topic: ITopic) => void;
}
