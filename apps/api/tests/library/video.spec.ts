import { beforeEach, describe, expect, test } from "bun:test";

import { SUBTITLES } from "#api-tests/library/library.constants";
import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";

const { api } = client;

function saveProgress(name: string, resumeSeconds: number, durationSeconds = 100) {
  return api.videos({ name }).progress.put({ resumeSeconds, durationSeconds });
}

async function listVideos(page = 1, pageSize = 50) {
  const { data } = await api.videos.get({ query: { page, pageSize } });
  return data;
}

async function findVideos(q: string) {
  const { data } = await api.videos.get({ query: { q, page: 1, pageSize: 50 } });
  return { total: data?.total, fileNames: data?.videos.map((video) => video.fileName) };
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
          itemTopic: "Queues",
          resumeSeconds: 0,
          durationSeconds: 0,
          isWatched: false,
        },
        {
          fileName: "queues-ch2.mp4",
          title: "Retries",
          itemSlug: "queues",
          itemTitle: "Queues",
          itemTopic: "Queues",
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

describe("GET /api/videos?q=", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter({ topic: "Workers" });
    await uploadChapter({
      name: "indexes.html",
      title: "Indexes 100%",
      topic: "PostgreSQL",
      body: '<h2>B-tree pages</h2><video src="/media/indexes-ch1.mp4"></video>',
    });
    await uploadFile("queues", "queues-ch2.vtt", SUBTITLES);
  });

  test.each([
    ["a part of the video title", "TREE", ["indexes-ch1.mp4"]],
    ["the chapter title", "queues", ["queues-ch1.mp4", "queues-ch2.mp4"]],
    ["the topic", "postgres", ["indexes-ch1.mp4"]],
    ["words from the title and the topic together", "pages postgresql", ["indexes-ch1.mp4"]],
    ["the words spoken in the video", "worker sends", ["queues-ch2.mp4"]],
    ["characters with a special meaning in SQL", "100%_", ["indexes-ch1.mp4"]],
    ["words that no single video contains", "retries postgresql", []],
    ["no letters or numbers", "%_'", []],
  ])("finds videos by %s", async (_, q, fileNames) => {
    expect(await findVideos(q)).toEqual({ total: fileNames.length, fileNames });
  });

  test("counts only the found videos when it splits them into pages", async () => {
    const { data } = await api.videos.get({ query: { q: "queues", page: 2, pageSize: 1 } });

    expect(data?.videos.map((video) => video.fileName)).toEqual(["queues-ch2.mp4"]);
    expect(data?.total).toBe(2);
  });

  test("refuses a text that is too long", async () => {
    expect(
      (await api.videos.get({ query: { q: "a".repeat(201), page: 1, pageSize: 50 } })).status,
    ).toBe(422);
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
