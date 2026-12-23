import { EHttpStatus } from "#api/shared/http/http.enums";

export const PUSH_TTL_SECONDS = 14_400;
export const UNCOMPRESSED_POINT = 4;
export const PUSH_GONE_STATUSES = [EHttpStatus.NOT_FOUND, EHttpStatus.GONE];
export const PUSH_TIMEOUT_MS = 10_000;
export const VAPID_COORDINATE_LENGTH = 43;
