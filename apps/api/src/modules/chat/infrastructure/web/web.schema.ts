import { t } from "elysia";

import { WEB_TEXT_MAX_LENGTH } from "#api/modules/chat/domain/web/web.constants";

const webText = t.String({ maxLength: WEB_TEXT_MAX_LENGTH });

export const tavilyResponse = t.Object({
  results: t.Array(
    t.Object({
      title: webText,
      url: webText,
      content: webText,
      published_date: t.Optional(t.Nullable(webText)),
    }),
  ),
});
