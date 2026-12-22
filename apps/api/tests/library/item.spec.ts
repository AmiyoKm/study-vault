import { beforeEach, describe, expect, test } from "bun:test";

import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";
import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchWorker, testDatabase } from "#api-tests/setup/setup.fixtures";

const { api, c, media } = client;

describe("/api/items/:slug", () => {
  beforeEach(resetLibrary);

  test("returns one item", async () => {
    await uploadChapter();

    const { data } = await api.items({ slug: "queues" }).get();

    expect(data).toMatchObject({ slug: "queues", title: "Queues", labels: [] });
  });

  test("changes only the given fields", async () => {
    await uploadChapter({ labels: ["redis"] });

    const renamed = await api.items({ slug: "queues" }).patch({ title: "Job queues" });
    const cleared = await api.items({ slug: "queues" }).patch({ labels: [] });

    expect(renamed.data).toMatchObject({ title: "Job queues", labels: ["redis"] });
    expect(cleared.data).toMatchObject({ title: "Job queues", labels: [] });
  });

  test("saves a chapter for later, and finds only the saved chapters", async () => {
    await uploadChapter();
    await uploadChapter({ name: "other.html", body: "" });

    const saved = await api.items({ slug: "queues" }).patch({ isSaved: true });
    const { data } = await api.items.get({ query: { page: 1, pageSize: 10, isSaved: true } });

    expect(saved.data).toMatchObject({ title: "Queues", isSaved: true });
    expect(data?.items.map((item) => item.slug)).toEqual(["queues"]);
    expect(data?.total).toBe(1);
  });

  test("keeps the saved mark when the chapter is replaced", async () => {
    await uploadChapter();
    await api.items({ slug: "queues" }).patch({ isSaved: true });

    expect((await uploadChapter()).data?.isSaved).toBe(true);
  });

  test("records reading progress, keeps the max percent, and auto-completes at 90%", async () => {
    await uploadChapter();

    const first = await api
      .items({ slug: "queues" })
      .progress.put({ lastAnchor: "retries", readPercent: 45 });
    const afterScrollUp = await api
      .items({ slug: "queues" })
      .progress.put({ lastAnchor: "intro", readPercent: 20 });
    const beforeDone = await api
      .items({ slug: "queues" })
      .progress.put({ lastAnchor: "details", readPercent: 89 });
    const mid = (await api.items({ slug: "queues" }).get()).data;

    expect(first.status).toBe(204);
    expect(afterScrollUp.status).toBe(204);
    expect(beforeDone.status).toBe(204);
    expect(mid).toMatchObject({ lastAnchor: "details", readPercent: 89, isCompleted: false });

    const done = await api
      .items({ slug: "queues" })
      .progress.put({ lastAnchor: "summary", readPercent: 90 });
    const finalItem = (await api.items({ slug: "queues" }).get()).data;

    expect(done.status).toBe(204);
    expect(finalItem).toMatchObject({ lastAnchor: "summary", readPercent: 90, isCompleted: true });
  });

  test("does not re-complete a chapter on progress writes after manual unmark", async () => {
    await uploadChapter();
    await api.items({ slug: "queues" }).progress.put({ lastAnchor: "summary", readPercent: 95 });
    await api.items({ slug: "queues" }).patch({ isCompleted: false });

    await api.items({ slug: "queues" }).progress.put({ lastAnchor: "metrics", readPercent: 95 });

    expect((await api.items({ slug: "queues" }).get()).data).toMatchObject({
      lastAnchor: "metrics",
      readPercent: 95,
      isCompleted: false,
    });
  });

  test("toggles isCompleted via PATCH and preserves progress when replaced", async () => {
    await uploadChapter();
    await api.items({ slug: "queues" }).progress.put({ lastAnchor: "retries", readPercent: 60 });

    const marked = await api.items({ slug: "queues" }).patch({ isCompleted: true });
    const replaced = await uploadChapter();
    const unmarked = await api.items({ slug: "queues" }).patch({ isCompleted: false });

    expect(marked.data).toMatchObject({ isCompleted: true, readPercent: 60 });
    expect(replaced.data).toMatchObject({
      lastAnchor: "retries",
      readPercent: 60,
      isCompleted: true,
    });
    expect(unmarked.data).toMatchObject({ isCompleted: false, readPercent: 60 });
  });

  test("rejects invalid reading progress values", async () => {
    await uploadChapter();

    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "a", readPercent: -1 }))
        .status,
    ).toBe(422);
    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "a", readPercent: 101 }))
        .status,
    ).toBe(422);
    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "a", readPercent: 50.5 }))
        .status,
    ).toBe(422);
    expect(
      (
        await api
          .items({ slug: "queues" })
          .progress.put({ lastAnchor: "a".repeat(201), readPercent: 10 })
      ).status,
    ).toBe(422);
    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "a\0b", readPercent: 10 }))
        .status,
    ).toBe(422);
    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "a\nb", readPercent: 10 }))
        .status,
    ).toBe(422);
    expect(
      (await api.items({ slug: "queues" }).progress.put({ lastAnchor: "   ", readPercent: 10 }))
        .status,
    ).toBe(422);
  });

  test("refuses an empty change", async () => {
    await uploadChapter();

    expect((await api.items({ slug: "queues" }).patch({})).status).toBe(422);
  });

  test("refuses a label that exceeds the max length after lowercasing", async () => {
    await uploadChapter();

    const { status } = await api.items({ slug: "queues" }).patch({ labels: ["İ".repeat(40)] });

    expect(status).toBe(422);
  });

  test("returns 400 for malformed JSON", async () => {
    await uploadChapter();

    const response = await fetchWorker(new URL("/api/items/queues", TEST_ORIGIN), {
      method: "PATCH",
      headers: {
        "Cf-Access-Jwt-Assertion": await createToken(),
        "Content-Type": "application/json",
      },
      body: "{bad json",
    });

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "Invalid request" });
  });

  test("returns 500 when a response fails schema validation", async () => {
    const badSlug = "x".repeat(201);
    await testDatabase
      .prepare("insert into items (slug, title, topic) values (?, ?, ?)")
      .bind(badSlug, "Bad", "Queues")
      .run();
    try {
      const { status, error } = await api.items.get({ query: { page: 1, pageSize: 10 } });

      expect(status).toBe(500);
      expect(error?.value).toEqual({ message: "Internal error" });
    } finally {
      await testDatabase.prepare("delete from items where slug = ?").bind(badSlug).run();
    }
  });

  test("deletes the item with its files, search rows and unused labels", async () => {
    const { data: created } = await uploadChapter({ labels: ["redis"] });
    await uploadFile("queues", "queues-ch1.mp4", "video");

    const { status } = await api.items({ slug: "queues" }).delete();
    const searchRow = await testDatabase
      .prepare("select count(*) as count from search where item_id = ?")
      .bind(created?.id ?? 0)
      .first<{ count: number }>();

    expect(status).toBe(204);
    expect((await api.items({ slug: "queues" }).get()).status).toBe(404);
    expect((await c({ slug: "queues" }).get()).status).toBe(404);
    expect((await media({ name: "queues-ch1.mp4" }).get()).status).toBe(404);
    expect(searchRow?.count).toBe(0);
    expect((await api.facets.get()).data).toEqual({ labels: [], topics: [] });
  });

  test("returns 404 for an unknown item", async () => {
    const item = api.items({ slug: "unknown" });

    expect((await item.get()).status).toBe(404);
    expect((await item.patch({ title: "New" })).status).toBe(404);
    expect((await item.delete()).status).toBe(404);
    expect((await item.visit.put()).status).toBe(404);
    expect((await item.progress.put({ lastAnchor: "", readPercent: 10 })).status).toBe(404);
  });
});

describe("GET /api/facets", () => {
  beforeEach(resetLibrary);

  test("lists the values that items use, sorted", async () => {
    await uploadChapter({ topic: "Queues", labels: ["redis", "bullmq"] });
    await uploadChapter({ name: "sql.html", body: "<h1>SQL</h1>", topic: "SQL" });
    await api.items({ slug: "queues" }).patch({ labels: ["bullmq"] });

    const { data } = await api.facets.get();

    expect(data).toEqual({
      labels: ["bullmq"],
      topics: [
        { name: "Queues", icon: null },
        { name: "SQL", icon: null },
      ],
    });
  });
});
