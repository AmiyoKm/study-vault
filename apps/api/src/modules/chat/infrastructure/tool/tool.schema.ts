import { t } from "elysia";

import { ANCHOR_MAX_LENGTH } from "#api/modules/chat/domain/chat/chat.constants";
import { QUERY_MAX_LENGTH, SLUG_MAX_LENGTH } from "#api/modules/chat/domain/tool/tool.constants";
import { WEB_TEXT_MAX_LENGTH } from "#api/modules/chat/domain/web/web.constants";

export const searchInput = t.Object({
  query: t.String({ minLength: 1, maxLength: QUERY_MAX_LENGTH }),
});

export const searchOutput = t.Array(
  t.Object({ url: t.String({ maxLength: WEB_TEXT_MAX_LENGTH }) }),
);

export const sectionInput = t.Object({
  slug: t.String({ minLength: 1, maxLength: SLUG_MAX_LENGTH }),
  anchor: t.String({ maxLength: ANCHOR_MAX_LENGTH, description: "Empty for the introduction" }),
});
