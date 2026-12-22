import { describe, expect, test } from "bun:test";

import { hasValidAccessToken } from "#api/shared/access/access.helpers";
import { requestWithToken, testAccessConfig } from "#api-tests/access/access.fixtures";

describe("hasValidAccessToken", () => {
  test("accepts a token that the team signed for this application", async () => {
    expect(await hasValidAccessToken(await requestWithToken(), testAccessConfig)).toBe(true);
  });

  test("refuses a request with no token", async () => {
    const request = new Request("https://vault.example.com/");

    expect(await hasValidAccessToken(request, testAccessConfig)).toBe(false);
  });

  test("refuses a token for a different application", async () => {
    const request = await requestWithToken({ audience: "other" });

    expect(await hasValidAccessToken(request, testAccessConfig)).toBe(false);
  });

  test("refuses a token from a different team", async () => {
    const request = await requestWithToken({ issuer: "https://other.example.com" });

    expect(await hasValidAccessToken(request, testAccessConfig)).toBe(false);
  });

  test("refuses an expired token", async () => {
    const request = await requestWithToken({ expiresAt: "-1h" });

    expect(await hasValidAccessToken(request, testAccessConfig)).toBe(false);
  });

  test("refuses a valid token when the audience setting is empty", async () => {
    const config = { ...testAccessConfig, audience: "" };

    expect(await hasValidAccessToken(await requestWithToken(), config)).toBe(false);
  });
});
