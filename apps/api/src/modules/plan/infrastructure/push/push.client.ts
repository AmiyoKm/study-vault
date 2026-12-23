import { buildPushHTTPRequest } from "@pushforge/builder";
import { Value } from "@sinclair/typebox/value";

import type { IAlert, IAlertChannel } from "#api/modules/plan/domain/alert/alert.interfaces";
import { EPushErrors } from "#api/modules/plan/domain/push/push.enums";
import type { IPushSubscription } from "#api/modules/plan/domain/push/push.interfaces";
import {
  PUSH_GONE_STATUSES,
  PUSH_TIMEOUT_MS,
  PUSH_TTL_SECONDS,
  UNCOMPRESSED_POINT,
} from "#api/modules/plan/infrastructure/push/push.constants";
import { pushRepository } from "#api/modules/plan/infrastructure/push/push.repository";
import { vapidKey } from "#api/modules/plan/infrastructure/push/push.schema";
import { bindings } from "#api/shared/bindings/bindings.client";
import { logError } from "#api/shared/http/http.helpers";
import { ROUTES } from "#api/shared/routes/routes.constants";

function toBytes(value: string): Uint8Array {
  return Uint8Array.fromBase64(value, { alphabet: "base64url" });
}

async function sendPush(
  subscription: IPushSubscription,
  { title, summary }: IAlert,
): Promise<boolean> {
  try {
    const { endpoint, headers, body } = await buildPushHTTPRequest({
      privateJWK: bindings.VAPID_PRIVATE_KEY,
      subscription,
      message: {
        payload: { title, body: summary, url: ROUTES.PLAN_PAGE },
        adminContact: bindings.APP_ORIGIN,
        options: { ttl: PUSH_TTL_SECONDS },
      },
    });
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(PUSH_TIMEOUT_MS),
    });
    await response.body?.cancel();
    if (PUSH_GONE_STATUSES.includes(response.status)) {
      await pushRepository.remove(endpoint);
    }
    if (!response.ok) {
      logError(`push ${response.status}`, EPushErrors.REFUSED);
    }
    return response.ok;
  } catch (error) {
    logError("push", error);
    return false;
  }
}

function parseKey(text: string): unknown {
  try {
    const key: unknown = JSON.parse(text);
    return key;
  } catch {
    return null;
  }
}

export function readPushKey(): string | null {
  if (!bindings.VAPID_PRIVATE_KEY) {
    return null;
  }
  const key = parseKey(bindings.VAPID_PRIVATE_KEY);
  if (!Value.Check(vapidKey, key)) {
    logError("push", EPushErrors.INVALID_KEY);
    return null;
  }
  return new Uint8Array([UNCOMPRESSED_POINT, ...toBytes(key.x), ...toBytes(key.y)]).toBase64({
    alphabet: "base64url",
    omitPadding: true,
  });
}

export const pushChannel: IAlertChannel = {
  send: async (alert) => {
    if (!bindings.VAPID_PRIVATE_KEY) {
      return false;
    }
    try {
      const subscriptions = await pushRepository.findAll();
      const results = await Promise.all(
        subscriptions.map((subscription) => sendPush(subscription, alert)),
      );
      return results.includes(true);
    } catch (error) {
      logError("push", error);
      return false;
    }
  },
};
