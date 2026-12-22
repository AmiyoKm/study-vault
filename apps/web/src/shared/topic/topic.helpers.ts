import { hashText } from "@/shared/seed/seed.helpers.ts";
import { TONES, TOPIC_STYLES } from "@/shared/topic/topic.constants.ts";
import { EMotif, ETone } from "@/shared/topic/topic.enums.ts";
import type { ITopicStyle } from "@/shared/topic/topic.interfaces.ts";

export function toTopicStyle(topic: string): ITopicStyle {
  const name = topic.toLowerCase();
  return (
    TOPIC_STYLES.get(name) ?? {
      tone: TONES[hashText(name) % TONES.length] ?? ETone.BLUE,
      motif: EMotif.SPINES,
    }
  );
}
