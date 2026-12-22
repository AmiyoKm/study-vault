import { beforeEach, describe, expect, test } from "bun:test";

import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";

const { api, c, media } = client;

describe("/api/items/:slug", () => {
  beforeEach(resetLibrary);

  test("returns one item", async () => {
    await uploadChapter({ day: 5 });

    const { data } = await api.items({ slug: "queues" }).get();

    expect(data).toMatchObject({ slug: "queues", title: "Queues", day: 5, labels: [] });
  });

  test("changes only the given fields", async () => {
    await uploadChapter({ day: 5, labels: ["redis"] });

    const renamed = await api.items({ slug: "queues" }).patch({ title: "Job queues" });
    const cleared = await api.items({ slug: "queues" }).patch({ day: null, labels: [] });

    expect(renamed.data).toMatchObject({ title: "Job queues", day: 5, labels: ["redis"] });
    expect(cleared.data).toMatchObject({ title: "Job queues", day: null, labels: [] });
  });

  test("refuses an empty change", async () => {
    await uploadChapter();

    expect((await api.items({ slug: "queues" }).patch({})).status).toBe(422);
  });

  test("deletes the item with its files, search rows and unused labels", async () => {
    await uploadChapter({ labels: ["redis"] });
    await uploadFile("queues", "queues-ch1.mp4", "video");

    const { status } = await api.items({ slug: "queues" }).delete();

    expect(status).toBe(204);
    expect((await api.items({ slug: "queues" }).get()).status).toBe(404);
    expect((await c({ slug: "queues" }).get()).status).toBe(404);
    expect((await media({ name: "queues-ch1.mp4" }).get()).status).toBe(404);
    expect((await api.facets.get()).data).toEqual({ labels: [], topics: [], days: [] });
  });

  test("returns 404 for an unknown item", async () => {
    const item = api.items({ slug: "unknown" });

    expect((await item.get()).status).toBe(404);
    expect((await item.patch({ title: "New" })).status).toBe(404);
    expect((await item.delete()).status).toBe(404);
  });
});

describe("GET /api/facets", () => {
  beforeEach(resetLibrary);

  test("lists the values that items use, sorted", async () => {
    await uploadChapter({ topic: "Queues", day: 6, labels: ["redis", "bullmq"] });
    await uploadChapter({ name: "sql.html", body: "<h1>SQL</h1>", topic: "SQL", day: 2 });
    await api.items({ slug: "queues" }).patch({ labels: ["bullmq"] });

    const { data } = await api.facets.get();

    expect(data).toEqual({ labels: ["bullmq"], topics: ["Queues", "SQL"], days: [2, 6] });
  });
});
