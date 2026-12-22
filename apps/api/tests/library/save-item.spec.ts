import { beforeEach, describe, expect, test } from "bun:test";

import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";
import type { IChapterInput } from "#api-tests/library/library.interfaces";

const { api, c, media } = client;

describe("POST /api/items", () => {
  beforeEach(resetLibrary);

  test("creates an item with a slug from the file name", async () => {
    const { data } = await uploadChapter({
      name: "Day 05_Post Commit.HTML",
      title: "  Post commit ",
      day: 5,
      labels: [" Redis", "queues", "redis"],
    });

    expect(data).toEqual({
      id: expect.any(Number),
      slug: "day-05-post-commit",
      title: "Post commit",
      topic: "Queues",
      day: 5,
      labels: ["queues", "redis"],
    });
  });

  test("serves the chapter with section ids and working links", async () => {
    await uploadChapter();

    const { data, response } = await c({ slug: "queues" }).get();
    const html = String(data);

    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(html).toContain('<h2 id="section-1">');
    expect(html).toContain('<h3 id="retries">');
    expect(html).toContain('<a href="/items/day-08-storage#keys" target="_top">');
    expect(html).toContain('<a href="https://example.com/docs" target="_blank" rel="noopener">');
    expect(html).toContain('<a href="#retries">');
    expect(html).toContain("aspect-ratio: auto 16 / 9");
  });

  test("replaces the chapter with the same slug and keeps its labels", async () => {
    await uploadChapter({ labels: ["redis"] });
    const { data } = await uploadChapter({ title: "Queues v2", body: "<h1>New text</h1>" });
    const list = await api.items.get({ query: { page: 1, pageSize: 10 } });
    const chapter = await c({ slug: "queues" }).get();

    expect(data).toMatchObject({ title: "Queues v2", labels: ["redis"] });
    expect(list.data?.total).toBe(1);
    expect(String(chapter.data)).toContain("New text");
  });

  test("deletes a video that the new chapter does not use", async () => {
    await uploadChapter();
    await uploadFile("queues", "queues-ch1.mp4", "video");
    await uploadChapter({ body: "<h1>Queues</h1>" });

    const { status } = await media({ name: "queues-ch1.mp4" }).get();

    expect(status).toBe(404);
  });

  test("refuses a chapter that uses a video of another item", async () => {
    await uploadChapter();

    const { status, error } = await uploadChapter({ name: "copy.html" });

    expect(status).toBe(409);
    expect(error?.value).toEqual({ message: "Another item uses a video of this chapter" });
  });

  test.each(["notes.pdf", ".html"])("refuses the file name %s", async (name) => {
    expect((await uploadChapter({ name })).status).toBe(422);
  });

  test("refuses a chapter over 1 MB", async () => {
    expect((await uploadChapter({ body: "a".repeat(1_100_000) })).status).toBe(422);
  });

  test.each<IChapterInput>([
    { title: "   " },
    { topic: "a\0b" },
    { day: 0 },
    { labels: ["a".repeat(41)] },
  ])("refuses the invalid field %p", async (input) => {
    expect((await uploadChapter(input)).status).toBe(422);
  });
});
