import { beforeEach, describe, expect, test } from "bun:test";

import { SUBTITLES } from "#api-tests/library/library.constants";
import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";

const { api } = client;

describe("video subtitles and item videos", () => {
  beforeEach(resetLibrary);

  test("lists item videos with hasSubtitles flag and returns ordered subtitle cues", async () => {
    await uploadChapter();
    await uploadFile("queues", "queues-ch1.vtt", SUBTITLES);

    const itemVideos = await api.items({ slug: "queues" }).videos.get();
    expect(itemVideos.status).toBe(200);
    expect(itemVideos.data).toMatchObject({
      videos: [
        {
          fileName: "queues-ch1.mp4",
          position: 1,
          resumeSeconds: 0,
          isWatched: false,
          hasSubtitles: true,
        },
        {
          fileName: "queues-ch2.mp4",
          position: 2,
          resumeSeconds: 0,
          isWatched: false,
          hasSubtitles: false,
        },
      ],
    });

    const subtitles = await api.videos({ name: "queues-ch1.mp4" }).subtitles.get();
    expect(subtitles.status).toBe(200);
    expect(subtitles.data?.fileName).toBe("queues-ch1.mp4");
    expect(subtitles.data?.cues.length).toBeGreaterThanOrEqual(2);
    const starts = subtitles.data?.cues.map((cue) => cue.startSeconds) ?? [];
    expect(starts).toEqual([...starts].sort((left, right) => left - right));
    expect(subtitles.data?.cues.map((cue) => cue.text).join(" ")).toContain("Meet Maya.");

    const emptySubtitles = await api.videos({ name: "queues-ch2.mp4" }).subtitles.get();
    expect(emptySubtitles.status).toBe(200);
    expect(emptySubtitles.data?.cues).toEqual([]);
  });

  test("returns 404 for unknown item or video", async () => {
    expect((await api.items({ slug: "missing" }).videos.get()).status).toBe(404);
    expect((await api.videos({ name: "missing.mp4" }).subtitles.get()).status).toBe(404);
  });
});
