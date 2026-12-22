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
      labels: [" Redis", "queues", "redis"],
    });

    expect(data).toEqual({
      id: expect.any(Number),
      slug: "day-05-post-commit",
      title: "Post commit",
      topic: "Queues",
      isSaved: false,
      lastAnchor: "",
      readPercent: 0,
      isCompleted: false,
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

  test.each(["notes.pdf", ".html", `${"a".repeat(201)}.html`])(
    "refuses the file name %s",
    async (name) => {
      const { status } = await uploadChapter({ name });
      const list = await api.items.get({ query: { page: 1, pageSize: 10 } });

      expect(status).toBe(422);
      expect(list.status).toBe(200);
      expect(list.data?.total).toBe(0);
    },
  );

  test.each(["", "   \n\t  "])("refuses an empty HTML file %p", async (content) => {
    const { status, error } = await api.items.post({
      html: new File([content], "empty.html"),
      title: "Empty",
      topic: "Queues",
    });

    expect(status).toBe(422);
    expect(error?.value).toEqual({ message: "The file is empty" });
  });

  test("refuses a chapter over 1 MB", async () => {
    expect((await uploadChapter({ body: "a".repeat(1_100_000) })).status).toBe(422);
  });

  test.each<IChapterInput>([
    { title: "   " },
    { topic: "a\0b" },
    { labels: ["a".repeat(41)] },
    { labels: ["İ".repeat(40)] },
  ])("refuses the invalid field %p", async (input) => {
    expect((await uploadChapter(input)).status).toBe(422);
  });

  test("replaces empty heading ids and skips ids already used in the document", async () => {
    await uploadChapter({
      body: '<h2 id="">Empty</h2><h2 id="section-2">Explicit</h2><h2>Auto</h2>',
    });

    const { data } = await c({ slug: "queues" }).get();
    const html = String(data);

    expect(html).toContain('<h2 id="section-1">Empty</h2>');
    expect(html).toContain('<h2 id="section-2">Explicit</h2>');
    expect(html).toContain('<h2 id="section-3">Auto</h2>');
  });

  test("rewrites relative html chapter links through toSlug", async () => {
    await uploadChapter({
      body: '<a href="Day_5.html">Day 5</a><a href="./Day%2006_Queues.HTML#top">Day 6</a>',
    });

    const { data } = await c({ slug: "queues" }).get();
    const html = String(data);

    expect(html).toContain('<a href="/items/day-5" target="_top">Day 5</a>');
    expect(html).toContain('<a href="/items/day-06-queues#top" target="_top">Day 6</a>');
  });
});
