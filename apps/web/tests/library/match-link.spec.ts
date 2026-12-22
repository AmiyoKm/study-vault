import { describe, expect, test } from "bun:test";

import {
  toMatchTarget,
  toMatchTitle,
} from "@/features/library/components/search/MatchLink/MatchLink.helpers.ts";
import { formatClock } from "@/shared/video/video.helpers.ts";

describe("formatClock", () => {
  test.each([
    [0, "0:00"],
    [94.7, "1:34"],
    [600, "10:00"],
  ])("shows %p seconds as %p", (seconds, clock) => {
    expect(formatClock(seconds)).toBe(clock);
  });
});

describe("toMatchTarget", () => {
  test("points to the section of a text match", () => {
    const match = { heading: "Acks", snippet: "", anchor: "section-2", video: null };

    expect(toMatchTarget(match)).toEqual({ hash: "section-2", search: {} });
  });

  test("points to the second of a video match", () => {
    const video = { fileName: "day-05-ch1.mp4", position: 1, startSeconds: 94.7 };
    const match = { heading: "Acks", snippet: "", anchor: "section-2", video };

    expect(toMatchTarget(match).search).toEqual({ video: "day-05-ch1.mp4", time: 94 });
  });
});

describe("toMatchTitle", () => {
  test("uses the heading of the video", () => {
    const video = { fileName: "day-05-ch4.mp4", position: 4, startSeconds: 89 };

    expect(toMatchTitle({ heading: "Acks", snippet: "", anchor: "", video })).toBe("Acks");
  });

  test("names a video that has no heading", () => {
    const video = { fileName: "day-05-ch4.mp4", position: 4, startSeconds: 89 };

    expect(toMatchTitle({ heading: "", snippet: "", anchor: "", video })).toBe("Video 4");
  });
});
