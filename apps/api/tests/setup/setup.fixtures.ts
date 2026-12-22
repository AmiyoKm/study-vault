import { serve } from "bun";

import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { createTestHarness } from "wrangler";

import type { ITokenClaims } from "#api-tests/access/access.interfaces";
import { TEST_AUDIENCE } from "#api-tests/setup/setup.constants";

const { privateKey, publicKey } = await generateKeyPair("RS256");
const publicJwk = { ...(await exportJWK(publicKey)), alg: "RS256" };

const accessServer = serve({
  port: 0,
  routes: { "/cdn-cgi/access/certs": Response.json({ keys: [publicJwk] }) },
});
const accessTeamDomain = accessServer.url.origin;

const workerServer = createTestHarness({
  root: `${import.meta.dir}/../..`,
  workers: [
    {
      configPath: "./wrangler.jsonc",
      vars: { ACCESS_TEAM_DOMAIN: accessTeamDomain, ACCESS_AUD: TEST_AUDIENCE },
    },
  ],
});
await workerServer.listen();
const handle = workerServer.getWorker<Cloudflare.Env>();
await handle.applyD1Migrations("DB");
// biome-ignore lint/nursery/noUnsafeTypeAssertion: Wrangler and Bun type the same fetch differently
const worker = (await handle.getExport()) as unknown as typeof globalThis;

const fetchWorker = Object.assign(
  (input: string | URL | Request, init?: RequestInit) => worker.fetch(String(input), init),
  { preconnect: fetch.preconnect },
);

export { accessServer, accessTeamDomain, fetchWorker, workerServer };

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
