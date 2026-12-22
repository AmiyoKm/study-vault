import { describe, expect, test } from "bun:test";

import {
  extractHeadings,
  readScrollProgress,
  resolveInitialAnchor,
  trackReading,
} from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.helpers.ts";

function createChapterMock(
  initialScrollY: number,
  headings: Array<{ id: string; top: () => number }>,
) {
  const docListeners = new Map<string, Set<() => void>>();
  const winListeners = new Map<string, Set<() => void>>();
  let scrollY = initialScrollY;
  const chapter = {
    documentElement: { scrollHeight: 2000, scrollTop: 0 },
    body: { scrollHeight: 2000, scrollTop: 0 },
    defaultView: {
      innerHeight: 1000,
      get scrollY() {
        return scrollY;
      },
      addEventListener(type: "pagehide", listener: () => void) {
        const set = winListeners.get(type) ?? new Set<() => void>();
        set.add(listener);
        winListeners.set(type, set);
      },
      removeEventListener(type: "pagehide", listener: () => void) {
        winListeners.get(type)?.delete(listener);
      },
    },
    addEventListener(type: "scroll", listener: () => void) {
      const set = docListeners.get(type) ?? new Set<() => void>();
      set.add(listener);
      docListeners.set(type, set);
    },
    removeEventListener(type: "scroll", listener: () => void) {
      docListeners.get(type)?.delete(listener);
    },
    querySelectorAll: () =>
      headings.map((heading) => ({
        id: heading.id,
        getBoundingClientRect: () => ({ top: heading.top() }),
      })),
  };
  return {
    chapter,
    docListeners,
    winListeners,
    scrollTo(nextY: number) {
      scrollY = nextY;
      for (const listener of docListeners.get("scroll") ?? []) {
        listener();
      }
    },
    hidePage() {
      for (const listener of winListeners.get("pagehide") ?? []) {
        listener();
      }
    },
  };
}

describe("extractHeadings", () => {
  test("extracts h2 and h3 headings with ids and trimmed text", () => {
    const headings = [
      { id: "intro", tagName: "H2", textContent: "  Introduction  " },
      { id: "details", tagName: "h3", textContent: "Core\nDetails" },
      { id: "   ", tagName: "H2", textContent: "Ignored blank id" },
      { id: "empty-text", tagName: "H2", textContent: "   " },
    ];
    expect(extractHeadings({ querySelectorAll: () => headings })).toEqual([
      { id: "intro", text: "Introduction", level: 2 },
      { id: "details", text: "Core Details", level: 3 },
    ]);
  });
});

describe("resolveInitialAnchor", () => {
  test("resumes last anchor only when no video and no hash are given", () => {
    expect(resolveInitialAnchor({ hash: "", video: undefined, resumeAnchor: "retries" })).toBe(
      "#retries",
    );
    expect(
      resolveInitialAnchor({ hash: "#intro", video: undefined, resumeAnchor: "retries" }),
    ).toBe("#intro");
    expect(resolveInitialAnchor({ hash: "", video: "demo.mp4", resumeAnchor: "retries" })).toBe("");
    expect(resolveInitialAnchor({ hash: "", video: undefined, resumeAnchor: "" })).toBe("");
  });
});

describe("readScrollProgress", () => {
  test("computes active heading, picks last heading at bottom, and guards detached DOM", () => {
    const headings = [
      { id: "intro", getBoundingClientRect: () => ({ top: -200 }) },
      { id: "retries", getBoundingClientRect: () => ({ top: 150 }) },
      { id: "metrics", getBoundingClientRect: () => ({ top: 600 }) },
    ];
    const chapter = {
      documentElement: { scrollHeight: 2000, scrollTop: 500 },
      body: { scrollHeight: 2000, scrollTop: 500 },
      defaultView: { innerHeight: 1000, scrollY: 500 },
      querySelectorAll: () => headings,
    };
    expect(readScrollProgress(chapter)).toEqual({ lastAnchor: "retries", readPercent: 50 });

    const bottomChapter = {
      ...chapter,
      defaultView: { innerHeight: 1000, scrollY: 999 },
    };
    expect(readScrollProgress(bottomChapter)).toEqual({ lastAnchor: "metrics", readPercent: 100 });

    const detached = {
      documentElement: { scrollHeight: 0, scrollTop: 0 },
      body: { scrollHeight: 0, scrollTop: 0 },
      defaultView: { innerHeight: 0, scrollY: 0 },
      querySelectorAll: () => [],
    };
    expect(readScrollProgress(detached)).toBeNull();
  });

  test("reports 100 percent when a chapter fits within one viewport", () => {
    const chapter = {
      documentElement: { scrollHeight: 700, scrollTop: 0 },
      body: { scrollHeight: 700, scrollTop: 0 },
      defaultView: { innerHeight: 900, scrollY: 0 },
      querySelectorAll: () => [],
    };
    expect(readScrollProgress(chapter)).toEqual({ lastAnchor: "", readPercent: 100 });
  });
});

describe("trackReading", () => {
  test("skips small scroll saves, saves crossing 90%, ignores pagehide before scroll, and flushes on unmount", () => {
    let firstTop = 100;
    let secondTop = 900;
    const mock = createChapterMock(0, [
      { id: "intro", top: () => firstTop },
      { id: "retries", top: () => secondTop },
    ]);
    const activeAnchors: string[] = [];
    const saved: Array<{ lastAnchor: string; readPercent: number }> = [];
    const scheduled: Array<() => void> = [];
    const cleanup = trackReading(mock.chapter, {
      initialAnchor: "intro",
      initialPercent: 0,
      maxAnchorLength: 10,
      schedule: (callback) => {
        scheduled.push(callback);
        return () => {
          scheduled.length = 0;
        };
      },
      scheduleFrame: (callback) => {
        callback();
        return () => undefined;
      },
      onActiveAnchor: (anchor) => activeAnchors.push(anchor),
      onProgress: (progress) => saved.push(progress),
    });

    mock.hidePage();
    expect(saved).toEqual([]);

    firstTop = -200;
    secondTop = 100;
    mock.scrollTo(500);
    expect(activeAnchors).toEqual(["retries"]);
    scheduled.pop()?.();
    expect(saved).toEqual([{ lastAnchor: "retries", readPercent: 50 }]);

    mock.scrollTo(550);
    scheduled.pop()?.();
    expect(saved).toHaveLength(1);

    mock.scrollTo(850);
    scheduled.pop()?.();
    mock.scrollTo(900);
    scheduled.pop()?.();
    expect(saved).toEqual([
      { lastAnchor: "retries", readPercent: 50 },
      { lastAnchor: "retries", readPercent: 85 },
      { lastAnchor: "retries", readPercent: 90 },
    ]);

    mock.scrollTo(950);
    cleanup();
    expect(mock.docListeners.get("scroll")?.size ?? 0).toBe(0);
    expect(mock.winListeners.get("pagehide")?.size ?? 0).toBe(0);
  });

  test("flushes cached pending progress on unmount and keeps prior anchor when heading id exceeds max", () => {
    const longId = "x".repeat(25);
    const mock = createChapterMock(0, [{ id: longId, top: () => 50 }]);
    const saved: Array<{ lastAnchor: string; readPercent: number }> = [];
    const cleanup = trackReading(mock.chapter, {
      initialAnchor: "intro",
      initialPercent: 0,
      maxAnchorLength: 10,
      schedule: () => () => undefined,
      scheduleFrame: (callback) => {
        callback();
        return () => undefined;
      },
      onActiveAnchor: () => undefined,
      onProgress: (progress) => saved.push(progress),
    });

    mock.scrollTo(400);
    cleanup();
    expect(saved).toEqual([{ lastAnchor: "intro", readPercent: 40 }]);
  });
});
