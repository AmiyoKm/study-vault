import { afterEach, beforeEach, expect, mock, test } from "bun:test";

import { Value } from "@sinclair/typebox/value";

import { vapidKey } from "#api/modules/plan/infrastructure/push/push.schema";
import { addDays } from "#api/shared/date/date.helpers";
import { scriptEmail } from "#api-tests/email/email.fixtures";
import { client } from "#api-tests/library/library.fixtures";
import {
  addPersonTask,
  answerLinks,
  eveningAt,
  listTasks,
  resetPlan,
  today,
} from "#api-tests/plan/plan.fixtures";
import { runCron } from "#api-tests/setup/setup.fixtures";

const publicKeyPattern = /^B[\w-]{86}$/u;
const endpoint = "https://push.example.com/device";

beforeEach(resetPlan);
afterEach(() => mock.restore());

function encode(bytes: ArrayBuffer | Uint8Array<ArrayBuffer>): string {
  return new Uint8Array(bytes).toBase64({ alphabet: "base64url", omitPadding: true });
}

async function subscribe(url = endpoint) {
  const { publicKey } = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"],
  );
  return client.api["push-subscriptions"].post({
    endpoint: url,
    keys: {
      p256dh: encode(await crypto.subtle.exportKey("raw", publicKey)),
      auth: encode(crypto.getRandomValues(new Uint8Array(16))),
    },
  });
}

test("returns the public key for the browser", async () => {
  const { data } = await client.api["push-subscriptions"].key.get();

  expect(data?.publicKey).toMatch(publicKeyPattern);
});

test.each([
  ["a short part", "a".repeat(42), false],
  ["a character that is not base64url", "!".repeat(43), false],
  ["the correct format", "-_aB9".repeat(9).slice(0, 43), true],
])("checks a key with %s", (_case, coordinate, isValid) => {
  expect(Value.Check(vapidKey, { x: coordinate, y: coordinate })).toBe(isValid);
});

test("sends the evening task to the phone when the email fails", async () => {
  scriptEmail(500);
  const requests = answerLinks({ [endpoint]: new Response(null, { status: 201 }) });
  await subscribe();
  await subscribe();
  await addPersonTask("rima");
  await runCron(eveningAt("23:55"));

  expect(requests).toHaveLength(1);
  expect(requests[0]?.headers.get("content-encoding")).toBe("aesgcm");
  expect(await listTasks()).toMatchObject([{ status: "sent" }]);
});

test("forgets a phone that is gone", async () => {
  scriptEmail();
  const requests = answerLinks({ [endpoint]: new Response(null, { status: 410 }) });
  await subscribe();
  await addPersonTask("rima");
  await addPersonTask("nabil");
  await runCron(eveningAt("23:55"));
  await runCron(eveningAt("23:55", addDays(today, 1)));

  expect(requests).toHaveLength(1);
});

test("refuses an endpoint that is not https", async () => {
  expect((await subscribe("http://push.example.com/device")).status).toBe(422);
});
