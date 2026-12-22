import { serve } from "bun";

import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { createTestHarness } from "wrangler";

import type { ITokenClaims } from "#api-tests/access/access.interfaces";
import { answerModelCall } from "#api-tests/model/model.fixtures";
import { TEST_AUDIENCE, TEST_SEARCH_KEY } from "#api-tests/setup/setup.constants";

const { privateKey, publicKey } = await generateKeyPair("RS256");
const publicJwk = { ...(await exportJWK(publicKey)), alg: "RS256" };

const accessServer = serve({
  port: 0,
  routes: { "/cdn-cgi/access/certs": Response.json({ keys: [publicJwk] }) },
});
const accessTeamDomain = accessServer.url.origin;

const modelServer = serve({ port: 0, fetch: answerModelCall });

const workerServer = createTestHarness({
  root: `${import.meta.dir}/../..`,
  workers: [
    {
      configPath: "./wrangler.jsonc",
      vars: { ACCESS_TEAM_DOMAIN: accessTeamDomain, ACCESS_AUD: TEST_AUDIENCE },
      secrets: { TAVILY_API_KEY: TEST_SEARCH_KEY },
      bindingOverrides: { AI: "model-mock" },
    },
    {
      configPath: "./tests/model/wrangler.jsonc",
      vars: { MODEL_ORIGIN: modelServer.url.origin },
    },
    { configPath: "./tests/chat-client/wrangler.jsonc" },
  ],
});
await workerServer.listen();
const handle = workerServer.getWorker<Cloudflare.Env>();
await handle.applyD1Migrations("DB");
const { DB: testDatabase } = await handle.getEnv();
const fetchWorker = await createFetcher();
const fetchChatClient = await createFetcher("chat-client");

async function createFetcher(name?: string) {
  // biome-ignore lint/nursery/noUnsafeTypeAssertion: Wrangler and Bun type the same fetch differently
  const worker = (await workerServer.getWorker(name).getExport()) as unknown as typeof globalThis;
  return Object.assign(
    (input: string | URL | Request, init?: RequestInit) => worker.fetch(String(input), init),
    { preconnect: fetch.preconnect },
  );
}

export {
  accessServer,
  accessTeamDomain,
  fetchChatClient,
  fetchWorker,
  modelServer,
  testDatabase,
  workerServer,
};

export function createToken(claims: Partial<ITokenClaims> = {}): Promise<string> {
  const { issuer, audience, expiresAt } = {
    issuer: accessTeamDomain,
    audience: TEST_AUDIENCE,
    expiresAt: "1h",
    ...claims,
  };
  return new SignJWT()
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expiresAt)
    .sign(privateKey);
}
