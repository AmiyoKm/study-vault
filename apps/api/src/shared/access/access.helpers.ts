import { errors, jwtVerify } from "jose";

import { ACCESS_TOKEN_ALGORITHMS, ACCESS_TOKEN_HEADER } from "#api/shared/access/access.constants";
import type { IAccessConfig } from "#api/shared/access/access.interfaces";

export async function hasValidAccessToken(
  request: Request,
  { teamDomain, audience, getKey }: IAccessConfig,
): Promise<boolean> {
  const token = request.headers.get(ACCESS_TOKEN_HEADER);
  if (!(token && teamDomain && audience)) {
    return false;
  }
  try {
    await jwtVerify(token, getKey, {
      issuer: teamDomain,
      audience,
      algorithms: ACCESS_TOKEN_ALGORITHMS,
      requiredClaims: ["exp"],
    });
    return true;
  } catch (error) {
    if (error instanceof errors.JOSEError) {
      return false;
    }
    throw error;
  }
}
