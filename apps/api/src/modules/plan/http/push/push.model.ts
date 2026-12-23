import { t } from "elysia";

import {
  PUSH_AUTH_LENGTH,
  PUSH_ENDPOINT_MAX,
  PUSH_KEY_LENGTH,
} from "#api/modules/plan/http/push/push.constants";
import { BASE64URL_PATTERN, LINK_PATTERN } from "#api/shared/http/http.constants";

export const pushBody = t.Object({
  endpoint: t.String({ maxLength: PUSH_ENDPOINT_MAX, pattern: LINK_PATTERN }),
  keys: t.Object({
    p256dh: t.String({
      minLength: PUSH_KEY_LENGTH,
      maxLength: PUSH_KEY_LENGTH,
      pattern: BASE64URL_PATTERN,
    }),
    auth: t.String({
      minLength: PUSH_AUTH_LENGTH,
      maxLength: PUSH_AUTH_LENGTH,
      pattern: BASE64URL_PATTERN,
    }),
  }),
});

export const pushKeyResponse = t.Object({
  publicKey: t.Nullable(t.String({ maxLength: PUSH_KEY_LENGTH })),
});
