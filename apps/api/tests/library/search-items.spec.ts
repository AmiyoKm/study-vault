import { beforeEach, describe, expect, test } from "bun:test";

import { SUBTITLES } from "#api-tests/library/library.constants";
import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";

function search(query: { q?: string; label?: string; topic?: string }) {
  return client.api.items.get({ query: { page: 1, pageSize: 10, ...query } });
}

async function slugsFor(query: Parameters<typeof search>[0]) {
  const { data } = await search(query);
  return data?.items.map((item) => item.slug);
}

describe("GET /api/items with a search", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter({ labels: ["redis"] });
    await uploadChapter({
      name: "indexes.html",
      title: "Indexes",
      topic: "SQL",
      labels: ["postgres"],
      body: "<h1>Indexes</h1><p>A receipt table needs an index.</p>",
    });
  });

  test("points to the section that contains the words", async () => {
    const { data } = await search({ q: "saves invoice" });

    expect(data?.total).toBe(1);
    expect(data?.items[0]?.matches).toEqual([
      {
        heading: "Post-commit enqueue",
        snippet: "The API saves the invoice.\nThen it adds the job.",
        anchor: "section-1",
        video: null,
      },
    ]);
  });

  test("points to the time in the video when the words are spoken", async () => {
    await uploadFile("queues", "queues-ch2.vtt", SUBTITLES);

    const { data } = await search({ q: "worker sends" });

    expect(data?.items[0]?.matches).toEqual([
      {
        heading: "Retries",
        snippet: "The worker sends a receipt.",
        anchor: "",
        video: { fileName: "queues-ch2.mp4", position: 2, startSeconds: 75.25 },
      },
    ]);
  });

  test("keeps subtitles when the chapter is replaced, and replaces old subtitles", async () => {
    await uploadFile("queues", "queues-ch2.vtt", SUBTITLES);
    await uploadChapter();
    await uploadFile("queues", "queues-ch2.vtt", SUBTITLES);

    const { data } = await search({ q: "maya" });

    expect(data?.items[0]?.matches).toHaveLength(1);
  });

  test("leaves the code of a diagram out", async () => {
    await uploadChapter({
      body: '<h2 id="flow">Flow</h2><p>The relay.</p><pre class="mermaid">A -->|1. SEND| B</pre><p>The end.</p>',
    });

    expect((await search({ q: "send" })).data?.items).toHaveLength(0);
    expect((await search({ q: "end" })).data?.items[0]?.matches[0]?.snippet).not.toContain("-->");
  });

  test("ranks a heading match before a body match", async () => {
    await uploadChapter({ name: "receipts.html", title: "Receipt", body: "<h1>x</h1><p>Text</p>" });

    expect(await slugsFor({ q: "receipt" })).toEqual(["receipts", "indexes"]);
  });

  test("finds an item by its new title", async () => {
    await client.api.items({ slug: "indexes" }).patch({ title: "Btree" });

    expect(await slugsFor({ q: "btree" })).toEqual(["indexes"]);
    expect(await slugsFor({ q: "indexes" })).toEqual(["indexes"]);
    expect((await search({ q: "btree" })).data?.items[0]?.matches[0]?.heading).toBe("Btree");
  });

  test.each(['"', "AND", "a* OR (", "NEAR(", "-", "secretword", "'; drop table items"])(
    "returns no items and no error for %p",
    async (q) => {
      const { data, status } = await search({ q });

      expect(status).toBe(200);
      expect(data?.total).toBe(0);
    },
  );

  test("matches the start of the last word and other word forms", async () => {
    expect(await slugsFor({ q: "invoi" })).toEqual(["queues"]);
    expect(await slugsFor({ q: "saving" })).toEqual(["queues"]);
  });

  test.each([
    [{ label: "redis" }, ["queues"]],
    [{ topic: "SQL" }, ["indexes"]],
    [{ label: "redis", topic: "SQL" }, []],
    [{ q: "receipt", label: "redis" }, []],
    [{ q: "receipt", label: "postgres" }, ["indexes"]],
  ])("filters by %p", async (query, slugs) => {
    expect(await slugsFor(query)).toEqual(slugs);
    expect((await search(query)).data?.total).toBe(slugs.length);
  });
});
