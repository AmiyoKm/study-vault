import { beforeEach, describe, expect, test } from "bun:test";

import { treaty } from "@elysia/eden";

import { createApp } from "#api/app";
import { insertItems, resetItems } from "#api-tests/library/library.fixtures";

const { api } = treaty(createApp(), { parseDate: false });

describe("GET /api/items", () => {
  beforeEach(resetItems);

  test("returns an empty page when the library is empty", async () => {
    const { data } = await api.items.get({ query: { page: 1, pageSize: 50 } });

    expect(data).toEqual({ items: [], page: 1, pageSize: 50, total: 0 });
  });

  test("returns the newest items first, split into pages", async () => {
    await insertItems(3);

    const first = await api.items.get({ query: { page: 1, pageSize: 2 } });
    const second = await api.items.get({ query: { page: 2, pageSize: 2 } });

    expect(first.data?.items.map((item) => item.slug)).toEqual(["chapter-3", "chapter-2"]);
    expect(second.data?.items.map((item) => item.slug)).toEqual(["chapter-1"]);
    expect(second.data?.total).toBe(3);
  });

  test("does not return the storage key", async () => {
    await insertItems(1);

    const { data } = await api.items.get({ query: { page: 1, pageSize: 1 } });

    expect(data?.items[0]).toEqual({
      id: expect.any(Number),
      slug: "chapter-1",
      title: "Chapter 1",
      topic: "SQL",
      day: 1,
    });
  });

  test("refuses a page size over the limit", async () => {
    const { error } = await api.items.get({ query: { page: 1, pageSize: 101 } });

    expect(error?.status).toBe(422);
    expect(error?.value).toEqual({ message: "Invalid request" });
  });
});
