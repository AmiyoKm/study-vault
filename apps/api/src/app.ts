import { Elysia } from "elysia";

import { clearChat } from "#api/modules/chat/chat.module";
import { createLibraryModule, libraryErrors } from "#api/modules/library/library.module";
import { createPlanModule, planErrors } from "#api/modules/plan/plan.module";
import { EHttpMessages, EHttpStatus } from "#api/shared/http/http.enums";
import { logError } from "#api/shared/http/http.helpers";
import type { TErrorBody } from "#api/shared/http/http.types";

export function createApp() {
  return new Elysia({ name: "app" })
    .use(libraryErrors)
    .use(planErrors)
    .onError({ as: "global" }, ({ code, error, path, status }) => {
      if (code === "NOT_FOUND") {
        return status(EHttpStatus.NOT_FOUND, {
          message: EHttpMessages.NOT_FOUND,
        } satisfies TErrorBody);
      }
      if (code === "PARSE") {
        return status(EHttpStatus.BAD_REQUEST, {
          message: EHttpMessages.INVALID_REQUEST,
        } satisfies TErrorBody);
      }
      if (code === "VALIDATION" && error.type !== "response") {
        return status(EHttpStatus.UNPROCESSABLE, {
          message: EHttpMessages.INVALID_REQUEST,
        } satisfies TErrorBody);
      }
      logError(path, error);
      return status(EHttpStatus.INTERNAL, {
        message: EHttpMessages.INTERNAL,
      } satisfies TErrorBody);
    })
    .use(createLibraryModule(clearChat))
    .use(createPlanModule());
}
