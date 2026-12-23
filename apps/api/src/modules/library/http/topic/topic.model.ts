import { t } from "elysia";

import { TOPIC_ICONS } from "#api/modules/library/domain/topic/topic.constants";
import { ITEM_TEXT_MAX_LENGTH } from "#api/modules/library/http/item/item.constants";
import { TEXT_PATTERN } from "#api/shared/http/http.constants";

const topicIcon = t.UnionEnum(TOPIC_ICONS);

export const topicIconBody = t.Object({
  name: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH, pattern: TEXT_PATTERN }),
  icon: topicIcon,
});

export const topicResponse = t.Object({
  name: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
  icon: t.Nullable(topicIcon),
});
