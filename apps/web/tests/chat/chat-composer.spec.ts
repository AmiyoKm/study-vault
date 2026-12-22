import { describe, expect, test } from "bun:test";

import { isSendKey } from "@/features/chat/components/composer/ChatComposer/ChatComposer.helpers.ts";
import { findSectionInView } from "@/features/chat/containers/panel/ChatThread/ChatThread.helpers.ts";

describe("isSendKey", () => {
  test("returns true only for a plain Enter key", () => {
    expect(isSendKey({ key: "Enter", shiftKey: false, isComposing: false })).toBe(true);
    expect(isSendKey({ key: "Enter", shiftKey: true, isComposing: false })).toBe(false);
    expect(isSendKey({ key: "Enter", shiftKey: false, isComposing: true })).toBe(false);
    expect(isSendKey({ key: "a", shiftKey: false, isComposing: false })).toBe(false);
  });
});

describe("findSectionInView", () => {
  test("returns the last heading above the reading line", () => {
    const headings = [
      { id: "intro", getBoundingClientRect: () => ({ top: -100 }) },
      { id: "design", getBoundingClientRect: () => ({ top: 200 }) },
      { id: "summary", getBoundingClientRect: () => ({ top: 500 }) },
    ];
    const chapter = {
      defaultView: { innerHeight: 1000 },
      querySelectorAll: () => headings,
    };

    expect(findSectionInView(chapter)).toBe("design");
  });

  test("returns an empty string when no chapter or heading is in view", () => {
    expect(findSectionInView(null)).toBe("");
    const chapter = {
      defaultView: { innerHeight: 1000 },
      querySelectorAll: () => [{ id: "later", getBoundingClientRect: () => ({ top: 800 }) }],
    };

    expect(findSectionInView(chapter)).toBe("");
  });
});
