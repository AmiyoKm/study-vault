import { t } from "elysia";

import {
  CHAPTER_SIZE_MAX,
  ITEM_ANCHOR_MAX,
  ITEM_LABEL_MAX,
  ITEM_LABELS_MAX,
  ITEM_READ_PERCENT_MAX,
  ITEM_SLUG_MAX,
  ITEM_TITLE_MAX,
  ITEM_TOPIC_MAX,
} from "#api/modules/library/domain/item/item.constants";
import {
  ITEM_PAGE_MAX,
  ITEM_PAGE_SIZE_DEFAULT,
  ITEM_PAGE_SIZE_MAX,
  ITEM_TEXT_MAX_LENGTH,
  LABEL_PATTERN,
} from "#api/modules/library/http/item/item.constants";
import { topicResponse } from "#api/modules/library/http/topic/topic.model";
import { SLUG_PATTERN, TEXT_PATTERN } from "#api/shared/http/http.constants";

const itemTitle = t.String({ maxLength: ITEM_TITLE_MAX, pattern: TEXT_PATTERN });
const itemTopic = t.String({ maxLength: ITEM_TOPIC_MAX, pattern: TEXT_PATTERN });
const itemLabel = t.String({ maxLength: ITEM_LABEL_MAX, pattern: LABEL_PATTERN });

const searchMatch = t.Object({
  heading: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  snippet: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  anchor: t.String({ maxLength: Number.MAX_SAFE_INTEGER }),
  video: t.Nullable(
    t.Object({
      fileName: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
      position: t.Integer(),
      startSeconds: t.Number(),
    }),
  ),
});

export const itemParams = t.Object({
  slug: t.String({ maxLength: ITEM_SLUG_MAX, pattern: SLUG_PATTERN }),
});

export const itemListQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: ITEM_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({
    minimum: 1,
    maximum: ITEM_PAGE_SIZE_MAX,
    default: ITEM_PAGE_SIZE_DEFAULT,
  }),
  q: t.Optional(t.String({ maxLength: ITEM_TEXT_MAX_LENGTH })),
  label: t.Optional(itemLabel),
  topic: t.Optional(itemTopic),
  isSaved: t.Optional(t.Boolean()),
});

export const itemUploadBody = t.Object({
  html: t.File({ maxSize: CHAPTER_SIZE_MAX }),
  title: itemTitle,
  topic: itemTopic,
  labels: t.Optional(t.ArrayQuery(itemLabel, { maxItems: ITEM_LABELS_MAX })),
});

export const itemChangesBody = t.Object(
  {
    title: t.Optional(itemTitle),
    topic: t.Optional(itemTopic),
    isSaved: t.Optional(t.Boolean()),
    isCompleted: t.Optional(t.Boolean()),
    labels: t.Optional(t.Array(itemLabel, { maxItems: ITEM_LABELS_MAX })),
  },
  { minProperties: 1 },
);

export const itemProgressBody = t.Object({
  lastAnchor: t.Union([
    t.Literal(""),
    t.String({ maxLength: ITEM_ANCHOR_MAX, pattern: TEXT_PATTERN }),
  ]),
  readPercent: t.Integer({ minimum: 0, maximum: ITEM_READ_PERCENT_MAX }),
});

export const itemResponse = t.Object({
  id: t.Integer(),
  slug: t.String({ maxLength: ITEM_SLUG_MAX }),
  title: t.String({ maxLength: ITEM_TITLE_MAX }),
  topic: t.String({ maxLength: ITEM_TOPIC_MAX }),
  isSaved: t.Boolean(),
  lastAnchor: t.String({ maxLength: ITEM_ANCHOR_MAX }),
  readPercent: t.Integer(),
  isCompleted: t.Boolean(),
  labels: t.Array(t.String({ maxLength: ITEM_LABEL_MAX })),
});

export const itemListResponse = t.Object({
  items: t.Array(t.Composite([itemResponse, t.Object({ matches: t.Array(searchMatch) })])),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});

export const itemFacetsResponse = t.Object({
  labels: t.Array(t.String({ maxLength: ITEM_LABEL_MAX })),
  topics: t.Array(topicResponse),
});
