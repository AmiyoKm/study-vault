import { TOPIC_ICONS } from "@/api/topics/topics.constants.ts";
import type { TTopicIcon } from "@/api/topics/topics.types.ts";
import { DEFAULT_ICONS, FALLBACK_ICON } from "@/components/topic/TopicIcon/TopicIcon.constants.ts";

export function toDefaultIcon(topic: string): TTopicIcon {
  const name = topic.toLowerCase();
  return TOPIC_ICONS.find((icon) => icon === name) ?? DEFAULT_ICONS.get(name) ?? FALLBACK_ICON;
}
