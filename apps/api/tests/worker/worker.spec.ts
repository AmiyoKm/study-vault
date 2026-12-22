import { describe, expect, test } from "bun:test";

import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchWorker } from "#api-tests/setup/setup.fixtures";

async function get(path: string): Promise<Response> {
  return fetchWorker(new URL(path, TEST_ORIGIN), {
    headers: { "Cf-Access-Jwt-Assertion": await createToken() },
  });
}

describe("worker", () => {
  test.each(["/", "/api/items", "/assets/index.js", "/c/queues/", "/media/queues-ch1.mp4"])(
    "denies %s without a token",
    async (path) => {
      expect((await fetchWorker(new URL(path, TEST_ORIGIN))).status).toBe(403);
    },
  );

  test.each(["/", "/items/queues"])("sends the web app for %s", async (path) => {
    const response = await get(path);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
  });

  test("returns a JSON error for an unknown API path", async () => {
    const response = await get("/api/unknown");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ message: "Not found" });
  });
});
