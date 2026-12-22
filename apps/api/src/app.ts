import { Elysia } from "elysia";

import { libraryModule } from "#api/modules/library/library.module";
import { EHttpMessages, EHttpStatus } from "#api/shared/http/http.enums";
import { logError } from "#api/shared/http/http.helpers";
import type { TErrorBody } from "#api/shared/http/http.types";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createApp() {
  return new Elysia({ name: "app", prefix: ROUTES.API_PREFIX })
    .onError(({ code, error, path, status }) => {
      if (code === "NOT_FOUND") {
        return status(EHttpStatus.NOT_FOUND, {
          message: EHttpMessages.NOT_FOUND,
        } satisfies TErrorBody);
      }
      if (code === "VALIDATION") {
        return status(EHttpStatus.UNPROCESSABLE, {
          message: EHttpMessages.INVALID_REQUEST,
        } satisfies TErrorBody);
      }
      logError(path, error);
      return status(EHttpStatus.INTERNAL, {
        message: EHttpMessages.INTERNAL,
      } satisfies TErrorBody);
    })
    .use(libraryModule);
}
