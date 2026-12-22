import { describe, expect, test } from "bun:test";

import { createRemoteJWKSet } from "jose";

import { hasValidAccessToken, isFromOtherSite } from "#api/shared/access/access.helpers";
import { TEST_AUDIENCE, TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { accessTeamDomain, createToken, fetchWorker } from "#api-tests/setup/setup.fixtures";

async function getStatus(token: string): Promise<number> {
  const { status } = await fetchWorker(new URL("/api/items", TEST_ORIGIN), {
    headers: { "Cf-Access-Jwt-Assertion": token },
  });
  return status;
}

describe("Cloudflare Access token", () => {
  test("accepts a token that the team signed for this application", async () => {
    expect(await getStatus(await createToken())).toBe(200);
  });

  test.each([
    ["a different application", { audience: "other" }],
    ["a different team", { issuer: "https://other.example.com" }],
    ["a session that ended", { expiresAt: "-1h" }],
  ])("refuses a token for %s", async (_, claims) => {
    expect(await getStatus(await createToken(claims))).toBe(403);
  });

  test.each([
    ["https://evil.example.com", true],
    ["null", true],
    [TEST_ORIGIN, false],
  ])("knows if the origin %s is a different site: %p", (origin, isOther) => {
    const request = new Request(TEST_ORIGIN, {
      headers: { Origin: origin },
    });

    expect(isFromOtherSite(request)).toBe(isOther);
  });

  test("accepts a request that has no origin", () => {
    expect(isFromOtherSite(new Request(TEST_ORIGIN))).toBe(false);
  });

  test("does not report a denied login when the team keys are not available", async () => {
    const request = new Request(TEST_ORIGIN, {
      headers: { "Cf-Access-Jwt-Assertion": await createToken() },
    });
    const getKey = createRemoteJWKSet(new URL("/no-keys", accessTeamDomain));
    const config = { teamDomain: accessTeamDomain, audience: TEST_AUDIENCE, getKey };

    await expect(hasValidAccessToken(request, config)).rejects.toThrow();
  });

  test("refuses a token with a changed signature", async () => {
    const [header, payload] = (await createToken()).split(".");
    const [, , signature] = (await createToken({ audience: "other" })).split(".");

    expect(await getStatus([header, payload, signature].join("."))).toBe(403);
  });

  test("refuses a valid token when the audience setting is empty", async () => {
    const request = new Request(TEST_ORIGIN, {
      headers: { "Cf-Access-Jwt-Assertion": await createToken() },
    });
    const getKey = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", accessTeamDomain));
    const config = { teamDomain: accessTeamDomain, audience: "", getKey };

    expect(await hasValidAccessToken(request, config)).toBe(false);
  });

  test("refuses a valid token when the team domain setting is empty", async () => {
    const request = new Request(TEST_ORIGIN, {
      headers: { "Cf-Access-Jwt-Assertion": await createToken() },
    });
    const getKey = createRemoteJWKSet(new URL("/cdn-cgi/access/certs", accessTeamDomain));
    const config = { teamDomain: "", audience: TEST_AUDIENCE, getKey };

    expect(await hasValidAccessToken(request, config)).toBe(false);
  });
});
