import type { TTopicIcon } from "#api/modules/library/domain/topic/topic.types";

export interface ITopic {
  name: string;
  icon: TTopicIcon | null;
}

export interface ITopicIconRequest {
  name: string;
  icon: TTopicIcon;
}

export interface ITopicRepository {
  saveIcon: (request: ITopicIconRequest) => Promise<boolean>;
}
