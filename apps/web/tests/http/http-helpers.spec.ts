import { describe, expect, test } from "bun:test";

import {
  ApiError,
  addErrorPrefix,
  apiErrorMessage,
  isSessionExpired,
} from "@/shared/http/http.helpers.ts";

describe("isSessionExpired", () => {
  test("returns true only for a 401 ApiError", () => {
    expect(isSessionExpired(new ApiError({ status: 401, value: null }))).toBe(true);
    expect(isSessionExpired(new ApiError({ status: 403, value: null }))).toBe(false);
    expect(isSessionExpired(new TypeError("network"))).toBe(false);
  });
});

describe("addErrorPrefix", () => {
  test("prefixes ApiError messages and preserves status", () => {
    const original = new ApiError({ status: 422, value: { message: "Too large" } });
    const prefixed = addErrorPrefix("clip.mp4", original);

    expect(prefixed).toBeInstanceOf(ApiError);
    expect(prefixed).toMatchObject({ status: 422, message: "clip.mp4: Too large" });
  });

  test("returns non-ApiError values unchanged", () => {
    const original = new TypeError("offline");

    expect(addErrorPrefix("clip.mp4", original)).toBe(original);
  });
});

describe("apiErrorMessage", () => {
  test("explains expired sessions without losing the form", () => {
    const message = apiErrorMessage(new ApiError({ status: 401, value: { message: "Denied" } }));

    expect(message).toContain("Sign in again");
  });

  test("returns the API message or a generic fallback", () => {
    expect(apiErrorMessage(new ApiError({ status: 500, value: { message: "Boom" } }))).toBe("Boom");
    expect(apiErrorMessage("unexpected")).toBe("Request failed");
  });
});
