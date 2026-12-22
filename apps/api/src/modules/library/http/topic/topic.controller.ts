import { Elysia } from "elysia";

import { saveTopicIcon } from "#api/modules/library/application/topic/save-topic-icon.use-case";
import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { topicIconBody } from "#api/modules/library/http/topic/topic.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createTopicController(library: Pick<ILibrary, "topics">) {
  return new Elysia({ name: "library.topic" }).patch(
    ROUTES.TOPICS,
    async ({ body }) => {
      await saveTopicIcon(library, body);
      return noContent();
    },
    {
      body: topicIconBody,
      response: { 404: errorBody, 422: errorBody, 500: errorBody },
    },
  );
}
