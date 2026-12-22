import { describe, expect, test } from "bun:test";

import {
  isWebLink,
  parseItemLink,
} from "@/features/chat/components/message/ChatLink/ChatLink.helpers.ts";

describe("parseItemLink", () => {
  test("reads the chapter and the section", () => {
    expect(parseItemLink("/items/postgres-indexes#section-3")).toEqual({
      params: { slug: "postgres-indexes" },
      search: {},
      hash: "section-3",
    });
  });

  test("reads the video and the second", () => {
    const link = parseItemLink("/items/postgres-indexes?video=ch1.mp4&time=94");

    expect(link?.search).toEqual({ video: "ch1.mp4", time: 94 });
  });

  test("drops a time that is not a number", () => {
    expect(parseItemLink("/items/postgres-indexes?time=soon")?.search).toEqual({});
  });

  test.each([
    [""],
    ["/"],
    ["/items/"],
    ["/items/a/b"],
    ["https://example.com/items/postgres-indexes"],
    ["//example.com/items/postgres-indexes"],
    ["streamdown:incomplete-link"],
  ])("rejects %p", (href) => {
    expect(parseItemLink(href)).toBeNull();
  });
});

describe("isWebLink", () => {
  test.each([
    ["https://example.com", true],
    ["http://example.com/a", true],
    ["streamdown:incomplete-link", false],
    ["javascript:alert(1)", false],
    ["/other", false],
  ])("%p is %p", (href, expected) => {
    expect(isWebLink(href)).toBe(expected);
  });
});
