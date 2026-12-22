import { beforeEach, describe, expect, test } from "bun:test";

import { client, resetLibrary, uploadChapter } from "#api-tests/library/library.fixtures";

const { api } = client;

function saveProgress(name: string, resumeSeconds: number, durationSeconds = 100) {
  return api.videos({ name }).progress.put({ resumeSeconds, durationSeconds });
}

async function listVideos(page = 1, pageSize = 50) {
  const { data } = await api.videos.get({ query: { page, pageSize } });
  return data;
}

describe("GET /api/videos", () => {
  beforeEach(resetLibrary);

  test("returns each video with its section, chapter and progress", async () => {
    await uploadChapter();

    expect(await listVideos()).toEqual({
      videos: [
        {
          fileName: "queues-ch1.mp4",
          title: "Post-commit enqueue",
          itemSlug: "queues",
          itemTitle: "Queues",
          resumeSeconds: 0,
          durationSeconds: 0,
          isWatched: false,
        },
        {
          fileName: "queues-ch2.mp4",
          title: "Retries",
          itemSlug: "queues",
          itemTitle: "Queues",
          resumeSeconds: 0,
          durationSeconds: 0,
          isWatched: false,
        },
      ],
      page: 1,
      pageSize: 50,
      total: 2,
    });
  });

  test("puts a space after the number of a heading", async () => {
    await uploadChapter({
      body: '<h2><span>1</span>Rows</h2> <video src="/media/queues-ch1.mp4"></video>',
    });

    expect((await listVideos())?.videos[0]?.title).toBe("1 Rows");
  });

  test("splits the videos into pages", async () => {
    await uploadChapter();

    const second = await listVideos(2, 1);

    expect(second?.videos.map((video) => video.fileName)).toEqual(["queues-ch2.mp4"]);
    expect(second?.total).toBe(2);
  });
});

describe("PUT /api/videos/:name/progress", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter();
  });

  test("saves the last position", async () => {
    expect((await saveProgress("queues-ch1.mp4", 40)).status).toBe(204);

    const list = await listVideos();

    expect(list?.videos[0]).toMatchObject({
      resumeSeconds: 40,
      durationSeconds: 100,
      isWatched: false,
    });
    expect(list?.videos[1]?.resumeSeconds).toBe(0);
  });

  test("marks a video as watched near its end, and keeps the mark", async () => {
    await saveProgress("queues-ch1.mp4", 90);
    await saveProgress("queues-ch1.mp4", 5);

    expect((await listVideos())?.videos[0]).toMatchObject({ resumeSeconds: 5, isWatched: true });
  });

  test("keeps the position when the chapter is replaced", async () => {
    await saveProgress("queues-ch2.mp4", 40);
    await uploadChapter({ body: '<h2>New title</h2><video src="/media/queues-ch2.mp4"></video>' });

    expect((await listVideos())?.videos).toEqual([
      expect.objectContaining({ title: "New title", resumeSeconds: 40, durationSeconds: 100 }),
    ]);
  });

  test("returns 404 for an unknown video", async () => {
    expect((await saveProgress("other.mp4", 1)).status).toBe(404);
  });

  test.each([
    { resumeSeconds: -1, durationSeconds: 100 },
    { resumeSeconds: 1, durationSeconds: 0 },
    { resumeSeconds: 1.5, durationSeconds: 100 },
    { resumeSeconds: 100_000, durationSeconds: 100_000 },
  ])("refuses the progress %o", async (progress) => {
    const { status } = await api.videos({ name: "queues-ch1.mp4" }).progress.put(progress);

    expect(status).toBe(422);
  });
});
