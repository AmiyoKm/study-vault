import { t } from "elysia";

import {
  CHAPTER_SIZE_MAX,
  ITEM_DAY_MAX,
  ITEM_LABELS_MAX,
  ITEM_PAGE_MAX,
  ITEM_PAGE_SIZE_DEFAULT,
  ITEM_PAGE_SIZE_MAX,
  ITEM_TEXT_MAX_LENGTH,
  LABEL_MAX_LENGTH,
  LABEL_PATTERN,
  SLUG_PATTERN,
  TEXT_PATTERN,
} from "#api/modules/library/http/item.constants";

const itemText = t.String({ maxLength: ITEM_TEXT_MAX_LENGTH, pattern: TEXT_PATTERN });
const itemDay = t.Integer({ minimum: 1, maximum: ITEM_DAY_MAX });
const itemLabel = t.String({ maxLength: LABEL_MAX_LENGTH, pattern: LABEL_PATTERN });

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
  slug: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH, pattern: SLUG_PATTERN }),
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
  topic: t.Optional(itemText),
  day: t.Optional(itemDay),
});

export const itemUploadBody = t.Object({
  html: t.File({ maxSize: CHAPTER_SIZE_MAX }),
  title: itemText,
  topic: itemText,
  day: t.Optional(itemDay),
  labels: t.Optional(t.ArrayQuery(itemLabel, { maxItems: ITEM_LABELS_MAX })),
});

export const itemChangesBody = t.Object(
  {
    title: t.Optional(itemText),
    topic: t.Optional(itemText),
    day: t.Optional(t.Nullable(itemDay)),
    labels: t.Optional(t.Array(itemLabel, { maxItems: ITEM_LABELS_MAX })),
  },
  { minProperties: 1 },
);

export const itemResponse = t.Object({
  id: t.Integer(),
  slug: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
  title: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
  topic: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
  day: t.Nullable(t.Integer()),
  labels: t.Array(t.String({ maxLength: LABEL_MAX_LENGTH })),
});

export const itemListResponse = t.Object({
  items: t.Array(t.Composite([itemResponse, t.Object({ matches: t.Array(searchMatch) })])),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});

export const itemFacetsResponse = t.Object({
  labels: t.Array(t.String({ maxLength: LABEL_MAX_LENGTH })),
  topics: t.Array(t.String({ maxLength: ITEM_TEXT_MAX_LENGTH })),
  days: t.Array(t.Integer()),
});
