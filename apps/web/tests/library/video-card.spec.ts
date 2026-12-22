import { describe, expect, test } from "bun:test";

import {
  toPlayedPercent,
  toResumeTarget,
} from "@/features/library/components/video/VideoCard/VideoCard.helpers.ts";

const VIDEO = {
  fileName: "day-05-ch1.mp4",
  title: "Acks",
  itemSlug: "day-05",
  itemTitle: "Queues",
  itemTopic: "Queues",
  resumeSeconds: 94,
  durationSeconds: 280,
  isWatched: false,
};

describe("toResumeTarget", () => {
  test("continues a started video at the saved second", () => {
    expect(toResumeTarget(VIDEO)).toEqual({ video: "day-05-ch1.mp4", time: 94 });
  });

  test("starts a watched video from the beginning", () => {
    expect(toResumeTarget({ ...VIDEO, isWatched: true })).toEqual({ video: "day-05-ch1.mp4" });
  });

  test("starts a new video from the beginning", () => {
    expect(toResumeTarget({ ...VIDEO, resumeSeconds: 0 })).toEqual({ video: "day-05-ch1.mp4" });
  });
});

describe("toPlayedPercent", () => {
  test("rounds to a whole percent", () => {
    expect(toPlayedPercent(VIDEO)).toBe(34);
  });
});
