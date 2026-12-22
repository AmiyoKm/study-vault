import { describe, expect, test } from "bun:test";

import { env } from "cloudflare:workers";

import worker from "#api/worker";
import { requestWithToken } from "#api-tests/access/access.fixtures";

describe("worker", () => {
  test.each(["/", "/api/items", "/assets/index.js"])("denies %s without a token", async (path) => {
    const response = await worker.fetch(new Request(`https://vault.example.com${path}`), env);

    expect(response.status).toBe(403);
  });

  test("denies a token that Cloudflare Access did not sign", async () => {
    const response = await worker.fetch(await requestWithToken(), env);

    expect(response.status).toBe(403);
  });
});
