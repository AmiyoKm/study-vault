import { expect, test } from "bun:test";

import { waitForDestroy } from "#api/modules/chat/domain/chat/chat.helpers";

test("accepts the stop of a chat agent that destroyed itself", async () => {
  expect(await waitForDestroy(Promise.reject(new Error("destroyed")))).toBeUndefined();
});

test("reports a chat agent that could not delete its data", async () => {
  await expect(waitForDestroy(Promise.reject(new Error("storage failed")))).rejects.toThrow(
    "storage failed",
  );
});
