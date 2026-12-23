import { t } from "elysia";

import {
  CARD_ANSWER_MAX,
  CARD_CHAPTER_MAX,
  CARD_PAGE_MAX,
  CARD_PAGE_SIZE_DEFAULT,
  CARD_PAGE_SIZE_MAX,
  CARD_PROMPT_MAX,
} from "#api/modules/library/domain/card/card.constants";
import {
  ITEM_SLUG_MAX,
  ITEM_TITLE_MAX,
  ITEM_TOPIC_MAX,
} from "#api/modules/library/domain/item/item.constants";
import { CARD_TEXT_PATTERN } from "#api/modules/library/http/card/card.constants";
import { TEXT_PATTERN } from "#api/modules/library/http/item/item.constants";
import { topicResponse } from "#api/modules/library/http/topic/topic.model";

const promptField = t.String({ maxLength: CARD_PROMPT_MAX, pattern: CARD_TEXT_PATTERN });
const answerField = t.String({ maxLength: CARD_ANSWER_MAX, pattern: CARD_TEXT_PATTERN });

export const cardParams = t.Object({
  id: t.Numeric({ minimum: 1, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 1 }),
});

export const cardListQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: CARD_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({ minimum: 1, maximum: CARD_PAGE_SIZE_MAX, default: CARD_PAGE_SIZE_DEFAULT }),
  isTrap: t.Optional(t.Boolean()),
});

export const cardUpdateBody = t.Object({ prompt: promptField, answer: answerField });

export const chapterCardsBody = t.Object({
  cards: t.Array(cardUpdateBody, { minItems: 1, maxItems: CARD_CHAPTER_MAX }),
});

export const cardAnswerBody = t.Object({ isSure: t.Boolean(), isCorrect: t.Boolean() });

export const cardCreateBody = t.Object({
  topic: t.String({ maxLength: ITEM_TOPIC_MAX, pattern: TEXT_PATTERN }),
  prompt: promptField,
  answer: answerField,
});

export const cardResponse = t.Object({
  id: t.Integer(),
  topic: t.String({ maxLength: ITEM_TOPIC_MAX }),
  icon: topicResponse.properties.icon,
  itemSlug: t.Nullable(t.String({ maxLength: ITEM_SLUG_MAX })),
  itemTitle: t.Nullable(t.String({ maxLength: ITEM_TITLE_MAX })),
  prompt: t.String({ maxLength: CARD_PROMPT_MAX }),
  answer: t.String({ maxLength: CARD_ANSWER_MAX }),
  trapDaysLeft: t.Integer(),
});

export const cardQueueResponse = t.Object({
  cards: t.Array(cardResponse),
  total: t.Integer(),
});

export const cardPageResponse = t.Object({
  cards: t.Array(cardResponse),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});
