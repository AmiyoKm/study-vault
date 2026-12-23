import { Elysia } from "elysia";

import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { pushBody, pushKeyResponse } from "#api/modules/plan/http/push/push.model";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createPushController({
  subscriptions,
  pushKey,
}: Pick<IPlan, "subscriptions" | "pushKey">) {
  return new Elysia({ name: "plan.push" })
    .get(ROUTES.PUSH_KEY, () => ({ publicKey: pushKey }), {
      response: { 200: pushKeyResponse, 500: errorBody },
    })
    .post(
      ROUTES.PUSH_SUBSCRIPTIONS,
      async ({ body }) => {
        await subscriptions.save(body);
        return noContent();
      },
      { body: pushBody, response: { 422: errorBody, 500: errorBody } },
    );
}
