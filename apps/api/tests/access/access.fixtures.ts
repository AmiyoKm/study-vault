import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";

import type { IAccessConfig } from "#api/shared/access/access.interfaces";
import type { ITokenClaims } from "#api-tests/access/access.interfaces";

const { privateKey, publicKey } = await generateKeyPair("RS256");

export const testAccessConfig: IAccessConfig = {
  teamDomain: "https://team.example.com",
  audience: "test-audience",
  getKey: createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), alg: "RS256" }] }),
};

export async function requestWithToken(claims: Partial<ITokenClaims> = {}): Promise<Request> {
  const { issuer, audience, expiresAt } = {
    issuer: testAccessConfig.teamDomain,
    audience: testAccessConfig.audience,
    expiresAt: "1h",
    ...claims,
  };
  const token = await new SignJWT()
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime(expiresAt)
    .sign(privateKey);
  return new Request("https://vault.example.com/", {
    headers: { "Cf-Access-Jwt-Assertion": token },
  });
}
