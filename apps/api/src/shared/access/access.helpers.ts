import { errors, jwtVerify } from "jose";

import {
  ACCESS_KEY_ERROR_CODES,
  ACCESS_TOKEN_ALGORITHMS,
  ACCESS_TOKEN_HEADER,
} from "#api/shared/access/access.constants";
import type { IAccessConfig } from "#api/shared/access/access.interfaces";

function isTokenError(error: unknown): boolean {
  return error instanceof errors.JOSEError && !ACCESS_KEY_ERROR_CODES.includes(error.code);
}

export function isFromOtherSite({ url, headers }: Request): boolean {
  const origin = headers.get("Origin");
  return origin !== null && origin !== new URL(url).origin;
}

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
    if (isTokenError(error)) {
      return false;
    }
    throw error;
  }
}
