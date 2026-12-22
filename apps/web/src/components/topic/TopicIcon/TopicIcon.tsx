import { TOPIC_GLYPHS } from "@/components/topic/TopicIcon/TopicIcon.constants.ts";
import { toDefaultIcon } from "@/components/topic/TopicIcon/TopicIcon.helpers.ts";
import type { ITopicIconProps } from "@/components/topic/TopicIcon/TopicIcon.interfaces.ts";
import { toTopicStyle } from "@/shared/topic/topic.helpers.ts";

export function TopicIcon({ topic, icon }: ITopicIconProps) {
  const { tone } = toTopicStyle(topic);
  const Glyph = TOPIC_GLYPHS[icon ?? toDefaultIcon(topic)];
  if (!("path" in Glyph)) {
    return <Glyph data-tone={tone} className="text-tone size-4 shrink-0" />;
  }
  return (
    <svg
      aria-hidden="true"
      data-tone={tone}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-tone size-4 shrink-0"
    >
      <path d={Glyph.path} />
    </svg>
  );
}
