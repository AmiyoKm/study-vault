import { t } from "elysia";

import {
  ITEM_PAGE_MAX,
  ITEM_PAGE_SIZE_DEFAULT,
  ITEM_PAGE_SIZE_MAX,
  ITEM_TEXT_MAX_LENGTH,
} from "#api/modules/library/http/item.constants";

export const itemListQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: ITEM_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({
    minimum: 1,
    maximum: ITEM_PAGE_SIZE_MAX,
    default: ITEM_PAGE_SIZE_DEFAULT,
  }),
});

export const itemListResponse = t.Object({
  items: t.Array(
    t.Object({
      id: t.Integer(),
      slug: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
      title: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
      topic: t.String({ maxLength: ITEM_TEXT_MAX_LENGTH }),
      day: t.Nullable(t.Integer()),
    }),
  ),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});
