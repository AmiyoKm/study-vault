import { afterEach, describe, expect, test } from "bun:test";

import {
  DARK_SCHEME_QUERY,
  INVERTED_LOOK,
  NATIVE_LOOK,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.constants.ts";
import {
  applyTheme,
  followTheme,
  isChapterDocument,
  showSection,
  showVideo,
  trackVideos,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import { THEME_ATTRIBUTE } from "@/shared/theme/theme.constants.ts";
import { ETheme } from "@/shared/theme/theme.enums.ts";
import type { IVideoProgress } from "@/shared/video/video.interfaces.ts";

function createFakeVideo(name: string, duration = 120) {
  const listeners = new Map<string, Array<() => void>>();
  let scrolled: ScrollIntoViewOptions | undefined;
  return {
    currentSrc: `https://example.test/c/day-05/${name}`,
    src: "",
    currentTime: 0,
    duration,
    paused: false,
    addEventListener(type: "pause" | "timeupdate", listener: () => void) {
      const list = listeners.get(type) ?? [];
      list.push(listener);
      listeners.set(type, list);
    },
    scrollIntoView(options?: ScrollIntoViewOptions) {
      scrolled = options;
    },
    emit(type: string) {
      for (const listener of listeners.get(type) ?? []) {
        listener();
      }
    },
    get scrolled() {
      return scrolled;
    },
  };
}

describe("isChapterDocument", () => {
  test("accepts HTML documents with body elements and rejects errors", () => {
    expect(isChapterDocument({ contentType: "text/html", body: { childElementCount: 2 } })).toBe(
      true,
    );
    expect(
      isChapterDocument({ contentType: "application/json", body: { childElementCount: 1 } }),
    ).toBe(false);
    expect(isChapterDocument({ contentType: "text/html", body: { childElementCount: 0 } })).toBe(
      false,
    );
    expect(isChapterDocument(null)).toBe(false);
  });
});

describe("showVideo", () => {
  test("seeks the matching video and scrolls it into view", () => {
    const first = createFakeVideo("intro.mp4");
    const second = createFakeVideo("demo.mp4");
    const chapter = { querySelectorAll: () => [first, second] };

    showVideo(chapter, { video: "demo.mp4", time: 42 });

    expect(first.currentTime).toBe(0);
    expect(second.currentTime).toBe(42);
    expect(second.scrolled).toEqual({ block: "center" });
  });
});

describe("showSection", () => {
  test("scrolls the matching heading into view", () => {
    let scrolled: ScrollIntoViewOptions | undefined;
    const heading = {
      id: "part-2",
      scrollIntoView(options?: ScrollIntoViewOptions) {
        scrolled = options;
      },
    };
    const chapter = { querySelectorAll: () => [heading] };

    showSection(chapter, "#part-2");

    expect(scrolled).toEqual({ block: "start" });
  });
});

describe("trackVideos", () => {
  test("saves on pause, every 15 seconds while playing, and on pagehide while playing", () => {
    const video = createFakeVideo("lesson.mp4", 99.2);
    const windowListeners = new Map<string, Array<() => void>>();
    const chapter = {
      defaultView: {
        addEventListener(type: "pagehide", listener: () => void) {
          const list = windowListeners.get(type) ?? [];
          list.push(listener);
          windowListeners.set(type, list);
        },
      },
      querySelectorAll: () => [video],
    };
    const saved: IVideoProgress[] = [];

    trackVideos(chapter, (progress) => saved.push(progress));

    video.currentTime = 10;
    video.emit("timeupdate");
    expect(saved).toHaveLength(0);

    video.currentTime = 15.6;
    video.emit("timeupdate");
    expect(saved).toEqual([{ fileName: "lesson.mp4", resumeSeconds: 15, durationSeconds: 100 }]);

    video.currentTime = 24.4;
    for (const listener of windowListeners.get("pagehide") ?? []) {
      listener();
    }
    expect(saved).toHaveLength(2);
    expect(saved[1]?.resumeSeconds).toBe(24);

    video.paused = true;
    video.currentTime = 30;
    for (const listener of windowListeners.get("pagehide") ?? []) {
      listener();
    }
    expect(saved).toHaveLength(2);

    video.emit("pause");
    expect(saved).toHaveLength(3);
    expect(saved[2]?.resumeSeconds).toBe(30);
  });
});

describe("applyTheme and followTheme", () => {
  const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");

  afterEach(() => {
    if (originalDocument) {
      Object.defineProperty(globalThis, "document", originalDocument);
      return;
    }
    Reflect.deleteProperty(globalThis, "document");
  });

  function createThemeChapter(isDark: boolean, hasDiagram: boolean) {
    const media = { mediaText: DARK_SCHEME_QUERY };
    const diagram = { style: { filter: "" } };
    let reloads = 0;
    let currentDark = isDark;
    const changeListeners: Array<() => void> = [];
    const chapter = {
      styleSheets: [{ href: null, cssRules: [{ media }] }],
      querySelector: () => {
        if (!hasDiagram) {
          return null;
        }
        return diagram;
      },
      querySelectorAll: () => {
        if (!hasDiagram) {
          return [];
        }
        return [diagram];
      },
      defaultView: {
        matchMedia: () => ({
          get matches() {
            return currentDark;
          },
          addEventListener: (_type: "change", listener: () => void) => {
            changeListeners.push(listener);
          },
        }),
        location: {
          reload: () => {
            reloads += 1;
          },
        },
      },
    };

    return {
      chapter,
      media,
      diagram,
      get reloads() {
        return reloads;
      },
      switchDark(nextDark: boolean) {
        currentDark = nextDark;
        for (const listener of changeListeners) {
          listener();
        }
      },
    };
  }

  test("inverts rules and diagrams when app theme disagrees with OS", () => {
    const { chapter, media, diagram } = createThemeChapter(true, true);

    applyTheme(chapter, ETheme.LIGHT);

    expect(media.mediaText).toBe(INVERTED_LOOK.query);
    expect(diagram.style.filter).toBe(INVERTED_LOOK.diagramFilter);
  });

  test("reloads on OS change only when app theme is system with a diagram", () => {
    let activeTheme = ETheme.LIGHT;
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: {
        documentElement: {
          getAttribute: (name: string) => {
            if (name !== THEME_ATTRIBUTE) {
              return null;
            }
            return activeTheme;
          },
        },
      },
    });

    const fixed = createThemeChapter(false, true);
    followTheme(fixed.chapter);
    expect(fixed.diagram.style.filter).toBe(NATIVE_LOOK.diagramFilter);

    fixed.switchDark(true);
    expect(fixed.reloads).toBe(0);
    expect(fixed.media.mediaText).toBe(INVERTED_LOOK.query);
    expect(fixed.diagram.style.filter).toBe(NATIVE_LOOK.diagramFilter);

    activeTheme = ETheme.SYSTEM;
    const system = createThemeChapter(false, true);
    followTheme(system.chapter);
    system.switchDark(true);
    expect(system.reloads).toBe(1);
  });
});
