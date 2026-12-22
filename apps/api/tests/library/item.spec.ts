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
