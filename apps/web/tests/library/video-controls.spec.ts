import { describe, expect, test } from "bun:test";

import {
  bindVideoShortcuts,
  findActiveCueIndex,
  nextLoopRange,
  readPlaybackRate,
  savePlaybackRate,
  shouldSeekLoop,
  stepPlaybackRate,
} from "@/features/library/components/video/TranscriptControls/TranscriptControls.helpers.ts";

function dispatchKey(init: {
  key: string;
  ctrlKey?: boolean;
  target?: { tagName?: string; isContentEditable?: boolean } | null;
}): Event {
  const event = new Event("keydown", { cancelable: true });
  Object.defineProperty(event, "key", { value: init.key });
  Object.defineProperty(event, "ctrlKey", { value: init.ctrlKey ?? false });
  Object.defineProperty(event, "metaKey", { value: false });
  Object.defineProperty(event, "altKey", { value: false });
  Object.defineProperty(event, "target", { value: init.target ?? null });
  globalThis.dispatchEvent(event);
  return event;
}

describe("findActiveCueIndex", () => {
  const cues = [{ startSeconds: 2 }, { startSeconds: 10 }, { startSeconds: 25 }];

  test("returns -1 before first cue or when empty", () => {
    expect(findActiveCueIndex([], 5)).toBe(-1);
    expect(findActiveCueIndex(cues, 1.5)).toBe(-1);
  });

  test("finds the latest cue whose startSeconds <= currentTime", () => {
    expect(findActiveCueIndex(cues, 2)).toBe(0);
    expect(findActiveCueIndex(cues, 9.9)).toBe(0);
    expect(findActiveCueIndex(cues, 10)).toBe(1);
    expect(findActiveCueIndex(cues, 40)).toBe(2);
  });
});

describe("playback rate helpers", () => {
  test("steps playback rates within allowed bounds", () => {
    expect(stepPlaybackRate(1, 1)).toBe(1.25);
    expect(stepPlaybackRate(2, 1)).toBe(2);
    expect(stepPlaybackRate(0.75, -1)).toBe(0.75);
  });

  test("persists allowed playback rate and falls back on invalid values", () => {
    const store = new Map<string, string>();
    const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
    try {
      expect(savePlaybackRate(1.5)).toBe(1.5);
      expect(readPlaybackRate()).toBe(1.5);
      expect(savePlaybackRate(9)).toBe(1);
      expect(readPlaybackRate()).toBe(1);
    } finally {
      if (original) {
        Object.defineProperty(globalThis, "localStorage", original);
      }
    }
  });
});

describe("A-B loop helpers", () => {
  test("cycles start -> end -> clear and detects wrap threshold", () => {
    const withStart = nextLoopRange({ start: null, end: null }, 10.7);
    expect(withStart).toEqual({ start: 10, end: null });
    const withBoth = nextLoopRange(withStart, 22.2);
    expect(withBoth).toEqual({ start: 10, end: 22 });
    expect(shouldSeekLoop(withBoth, 21.9)).toBe(false);
    expect(shouldSeekLoop(withBoth, 22)).toBe(true);
    expect(nextLoopRange(withBoth, 23)).toEqual({ start: null, end: null });
  });
});

describe("bindVideoShortcuts", () => {
  test("dispatches j/k/l/[/] outside editable controls and ignores inputs", () => {
    const events: string[] = [];
    const unbind = bindVideoShortcuts(null, {
      onSeekDelta: (delta) => events.push(`seek:${delta}`),
      onTogglePlay: () => events.push("toggle"),
      onStepRate: (delta) => events.push(`rate:${delta}`),
    });
    dispatchKey({ key: "j" });
    dispatchKey({ key: "k" });
    dispatchKey({ key: "l" });
    dispatchKey({ key: "[" });
    dispatchKey({ key: "]" });
    dispatchKey({ key: "j", ctrlKey: true });
    dispatchKey({ key: "k", target: { tagName: "INPUT" } });
    dispatchKey({ key: "l", target: { tagName: "DIV", isContentEditable: true } });
    unbind();
    dispatchKey({ key: "k" });
    expect(events).toEqual(["seek:-10", "toggle", "seek:10", "rate:-1", "rate:1"]);
  });
});
