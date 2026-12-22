import { t } from "elysia";

import { ERROR_MESSAGE_MAX_LENGTH } from "#api/shared/http/http.constants";

export const errorBody = t.Object({
  message: t.String({ maxLength: ERROR_MESSAGE_MAX_LENGTH }),
});
