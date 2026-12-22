import { errors } from "jose";

export const ACCESS_TOKEN_HEADER = "Cf-Access-Jwt-Assertion";
export const ACCESS_TOKEN_ALGORITHMS = ["RS256"];
export const ACCESS_KEY_ERROR_CODES = [errors.JWKSTimeout.code, errors.JOSEError.code];
