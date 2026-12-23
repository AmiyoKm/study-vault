import { describe, expect, test } from "bun:test";

import {
  bindBookmarkShortcut,
  findActiveVideo,
  readSelectionPopover,
} from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.helpers.ts";

function dispatchKey(init: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  target?: { tagName?: string; isContentEditable?: boolean } | null;
}): Event {
  const event = new Event("keydown", { cancelable: true });
  Object.defineProperty(event, "key", { value: init.key });
  Object.defineProperty(event, "ctrlKey", { value: init.ctrlKey ?? false });
  Object.defineProperty(event, "metaKey", { value: init.metaKey ?? false });
  Object.defineProperty(event, "altKey", { value: false });
  Object.defineProperty(event, "shiftKey", { value: false });
  Object.defineProperty(event, "target", { value: init.target ?? null });
  globalThis.dispatchEvent(event);
  return event;
}

describe("bindBookmarkShortcut", () => {
  test("triggers on plain lowercase or uppercase b outside editable inputs", () => {
    let count = 0;
    const unbind = bindBookmarkShortcut(null, () => {
      count += 1;
    });
    const lower = dispatchKey({ key: "b", target: { tagName: "BODY" } });
    const upper = dispatchKey({ key: "B", target: null });
    unbind();
    dispatchKey({ key: "b", target: null });
    expect(count).toBe(2);
    expect(lower.defaultPrevented).toBe(true);
    expect(upper.defaultPrevented).toBe(true);
  });

  test("ignores modifier combos, other keys, and editable controls", () => {
    let count = 0;
    const unbind = bindBookmarkShortcut(null, () => {
      count += 1;
    });
    dispatchKey({ key: "b", ctrlKey: true });
    dispatchKey({ key: "b", metaKey: true });
    dispatchKey({ key: "k" });
    dispatchKey({ key: "b", target: { tagName: "INPUT" } });
    dispatchKey({ key: "b", target: { tagName: "TEXTAREA" } });
    dispatchKey({ key: "b", target: { tagName: "DIV", isContentEditable: true } });
    unbind();
    expect(count).toBe(0);
  });
});

describe("annotation DOM helpers null and empty guards", () => {
  test("returns null when chapter document is absent", () => {
    expect(findActiveVideo(null)).toBeNull();
    expect(readSelectionPopover(null, { width: 800, height: 600 })).toBeNull();
  });
});
