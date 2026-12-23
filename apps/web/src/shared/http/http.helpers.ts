import { EHttpMessages, EHttpStatus } from "@/shared/http/http.enums.ts";
import type { IHttpFailure } from "@/shared/http/http.interfaces.ts";

function readStatus(status: unknown): number | null {
  if (typeof status !== "number") {
    return null;
  }
  return status;
}

function readMessage(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("message" in value)) {
    return null;
  }
  if (typeof value.message !== "string") {
    return null;
  }
  return value.message;
}

export class ApiError extends Error {
  override readonly name = "ApiError";
  readonly status: number | null;

  constructor({ status, value }: IHttpFailure) {
    super(readMessage(value) ?? EHttpMessages.REQUEST_FAILED);
    this.status = readStatus(status);
  }
}

export function apiErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return EHttpMessages.REQUEST_FAILED;
  }
  if (isSessionExpired(error)) {
    return EHttpMessages.SESSION_EXPIRED;
  }
  return error.message;
}

export function isRetryable(error: unknown): boolean {
  if (!(error instanceof ApiError) || error.status === null) {
    return true;
  }
  return (
    error.status < EHttpStatus.BAD_REQUEST ||
    error.status >= EHttpStatus.INTERNAL ||
    error.status === EHttpStatus.REQUEST_TIMEOUT ||
    error.status === EHttpStatus.TOO_MANY_REQUESTS
  );
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === EHttpStatus.NOT_FOUND;
}

export function isConflict(error: unknown): boolean {
  return error instanceof ApiError && error.status === EHttpStatus.CONFLICT;
}

export function isSessionExpired(error: unknown): boolean {
  return error instanceof ApiError && error.status === EHttpStatus.UNAUTHORIZED;
}

export function addErrorPrefix(prefix: string, error: unknown): unknown {
  if (!(error instanceof ApiError)) {
    return error;
  }
  return new ApiError({
    status: error.status,
    value: { message: `${prefix}: ${error.message}` },
  });
}
