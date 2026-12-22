import { describe, expect, test } from "bun:test";

import { ApiError, isRetryable } from "@/shared/http/http.helpers.ts";

describe("isRetryable", () => {
  test.each([400, 401, 403, 404, 422])("does not retry status %d", (status) => {
    expect(isRetryable(new ApiError({ status, value: null }))).toBe(false);
  });

  test.each([408, 429, 500, 503])("retries status %d", (status) => {
    expect(isRetryable(new ApiError({ status, value: null }))).toBe(true);
  });

  test("retries a network failure", () => {
    expect(isRetryable(new TypeError("Failed to fetch"))).toBe(true);
  });
});
