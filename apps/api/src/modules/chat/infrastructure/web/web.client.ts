import { Value } from "@sinclair/typebox/value";

import { EChatErrors } from "#api/modules/chat/domain/chat/chat.enums";
import { ChatError } from "#api/modules/chat/domain/chat/chat.errors";
import { WEB_RESULTS_MAX, WEB_SEARCH_TIMEOUT_MS } from "#api/modules/chat/domain/web/web.constants";
import { EWebSearchLimits } from "#api/modules/chat/domain/web/web.enums";
import type { IWebSearch } from "#api/modules/chat/domain/web/web.interfaces";
import { tavilyResponse } from "#api/modules/chat/infrastructure/web/web.schema";
import { bindings } from "#api/shared/bindings/bindings.client";
import { ROUTES } from "#api/shared/routes/routes.constants";

async function readResults(response: Response) {
  if (response.status in EWebSearchLimits) {
    throw new ChatError(EChatErrors.SEARCH_LIMIT);
  }
  const body: unknown = await response.json();
  if (!(response.ok && Value.Check(tavilyResponse, body))) {
    throw new ChatError(EChatErrors.SEARCH_FAILED, { cause: body });
  }
  return body.results;
}

export const tavilySearch: IWebSearch = {
  search: async (query) => {
    const response = await fetch(ROUTES.TAVILY_SEARCH, {
      method: "POST",
      headers: {
        authorization: `Bearer ${bindings.TAVILY_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        query,
        search_depth: "basic",
        max_results: WEB_RESULTS_MAX,
        include_published_date: true,
      }),
      signal: AbortSignal.timeout(WEB_SEARCH_TIMEOUT_MS),
    });
    const results = await readResults(response);
    return results.map(({ title, url, content, published_date: publishedDate = null }) => ({
      title,
      url,
      text: content,
      publishedDate,
    }));
  },
};
