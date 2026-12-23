import { t } from "elysia";

import {
  ANNOTATION_NOTE_MAX,
  ANNOTATION_PAGE_MAX,
  ANNOTATION_PAGE_SIZE_DEFAULT,
  ANNOTATION_PAGE_SIZE_MAX,
  ANNOTATION_QUERY_MAX,
  ANNOTATION_QUOTE_MAX,
} from "#api/modules/library/domain/annotation/annotation.constants";
import { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import {
  ITEM_ANCHOR_MAX,
  ITEM_SLUG_MAX,
  ITEM_TITLE_MAX,
  ITEM_TOPIC_MAX,
} from "#api/modules/library/domain/item/item.constants";
import { MULTILINE_TEXT_PATTERN } from "#api/modules/library/http/annotation/annotation.constants";
import {
  ITEM_TEXT_MAX_LENGTH,
  SLUG_PATTERN,
  TEXT_PATTERN,
} from "#api/modules/library/http/item/item.constants";
import { VIDEO_SECONDS_MAX } from "#api/modules/library/http/video/video.constants";

const anchorField = t.Union([
  t.Literal(""),
  t.String({ maxLength: ITEM_ANCHOR_MAX, pattern: TEXT_PATTERN }),
]);
const quoteField = t.String({ maxLength: ANNOTATION_QUOTE_MAX, pattern: MULTILINE_TEXT_PATTERN });
const noteField = t.String({ maxLength: ANNOTATION_NOTE_MAX, pattern: MULTILINE_TEXT_PATTERN });

export const annotationParams = t.Object({
  id: t.Numeric({ minimum: 1, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 1 }),
});

export const annotationListQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: ANNOTATION_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({
    minimum: 1,
    maximum: ANNOTATION_PAGE_SIZE_MAX,
    default: ANNOTATION_PAGE_SIZE_DEFAULT,
  }),
  itemSlug: t.Optional(t.String({ maxLength: ITEM_SLUG_MAX, pattern: SLUG_PATTERN })),
  kind: t.Optional(t.Enum(EAnnotationKind)),
  q: t.Optional(t.String({ maxLength: ANNOTATION_QUERY_MAX })),
});

export const annotationCreateBody = t.Object({
  kind: t.Enum(EAnnotationKind),
  anchor: t.Optional(anchorField),
  videoName: t.Optional(
    t.Nullable(t.String({ maxLength: ITEM_TEXT_MAX_LENGTH, pattern: TEXT_PATTERN })),
  ),
  timestampSeconds: t.Optional(t.Nullable(t.Integer({ minimum: 0, maximum: VIDEO_SECONDS_MAX }))),
  quote: t.Optional(quoteField),
  note: t.Optional(noteField),
});

export const annotationUpdateBody = t.Object({
  note: noteField,
});

export const annotationResponse = t.Object({
  id: t.Integer(),
  itemSlug: t.String({ maxLength: ITEM_SLUG_MAX }),
  itemTitle: t.String({ maxLength: ITEM_TITLE_MAX }),
  itemTopic: t.String({ maxLength: ITEM_TOPIC_MAX }),
  videoName: t.Nullable(t.String({ maxLength: ITEM_TEXT_MAX_LENGTH })),
  videoPosition: t.Nullable(t.Integer()),
  kind: t.Enum(EAnnotationKind),
  anchor: t.String({ maxLength: ITEM_ANCHOR_MAX }),
  timestampSeconds: t.Nullable(t.Integer()),
  quote: t.String({ maxLength: ANNOTATION_QUOTE_MAX }),
  note: t.String({ maxLength: ANNOTATION_NOTE_MAX }),
  createdAt: t.Integer(),
  updatedAt: t.Integer(),
});

export const annotationPageResponse = t.Object({
  annotations: t.Array(annotationResponse),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});
