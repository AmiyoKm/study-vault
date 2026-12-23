import { beforeEach, describe, expect, test } from "bun:test";

import { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import { client, resetLibrary, uploadChapter } from "#api-tests/library/library.fixtures";

const { api } = client;

describe("/api/annotations", () => {
  beforeEach(resetLibrary);

  test("creates, filters, searches, updates, and deletes highlights", async () => {
    await uploadChapter();
    const created = await api.items({ slug: "queues" }).annotations.post({
      kind: EAnnotationKind.HIGHLIGHT,
      anchor: "retries",
      quote: "Exponential backoff spreads retry storms",
      note: "Use full jitter in production",
    });

    expect(created.status).toBe(200);
    expect(created.data).toMatchObject({
      itemSlug: "queues",
      itemTitle: "Queues",
      itemTopic: "Queues",
      videoName: null,
      videoPosition: null,
      kind: EAnnotationKind.HIGHLIGHT,
      anchor: "retries",
      timestampSeconds: null,
      quote: "Exponential backoff spreads retry storms",
      note: "Use full jitter in production",
    });

    const id = created.data?.id ?? 0;
    const bySlug = await api.annotations.get({
      query: { page: 1, pageSize: 20, itemSlug: "queues", kind: EAnnotationKind.HIGHLIGHT },
    });
    expect(bySlug.data?.total).toBe(1);

    const byNoteQuery = await api.annotations.get({
      query: { page: 1, pageSize: 20, q: "jitter" },
    });
    expect(byNoteQuery.data?.annotations.map((row) => row.id)).toEqual([id]);

    const itemSearch = await api.items.get({ query: { page: 1, pageSize: 20, q: "jitter" } });
    expect(itemSearch.data?.items[0]?.slug).toBe("queues");
    expect(itemSearch.data?.items[0]?.matches[0]).toMatchObject({
      heading: "Note",
      anchor: "retries",
      video: null,
    });

    const updated = await api.annotations({ id }).patch({ note: "Prefer decorrelated backoff" });
    expect(updated.status).toBe(200);
    expect(updated.data?.note).toBe("Prefer decorrelated backoff");

    expect(
      (await api.annotations.get({ query: { page: 1, pageSize: 20, q: "jitter" } })).data?.total,
    ).toBe(0);
    expect(
      (await api.annotations.get({ query: { page: 1, pageSize: 20, q: "decorrelated" } })).data
        ?.total,
    ).toBe(1);

    const removed = await api.annotations({ id }).delete();
    expect(removed.status).toBe(204);
    expect((await api.annotations({ id }).delete()).status).toBe(404);
    expect(
      (await api.annotations.get({ query: { page: 1, pageSize: 20, q: "decorrelated" } })).data
        ?.total,
    ).toBe(0);
  });

  test("creates video bookmarks, checks ownership, and surfaces them in library search", async () => {
    await uploadChapter();
    await uploadChapter({ name: "other.html", title: "Other", topic: "SQL", body: "<p>Other</p>" });

    const created = await api.items({ slug: "queues" }).annotations.post({
      kind: EAnnotationKind.BOOKMARK,
      videoName: "queues-ch1.mp4",
      timestampSeconds: 42,
      note: "Check consumer heartbeat timeout",
    });

    expect(created.status).toBe(200);
    expect(created.data).toMatchObject({
      kind: EAnnotationKind.BOOKMARK,
      videoName: "queues-ch1.mp4",
      videoPosition: 1,
      timestampSeconds: 42,
    });

    const wrongOwner = await api.items({ slug: "other" }).annotations.post({
      kind: EAnnotationKind.BOOKMARK,
      videoName: "queues-ch1.mp4",
      timestampSeconds: 10,
    });
    expect(wrongOwner.status).toBe(404);

    const searchHits = await api.items.get({ query: { page: 1, pageSize: 20, q: "heartbeat" } });
    expect(searchHits.data?.items[0]?.matches[0]).toMatchObject({
      heading: "Note",
      video: { fileName: "queues-ch1.mp4", position: 1, startSeconds: 42 },
    });

    await uploadChapter({ body: "<p>No videos anymore</p>" });
    expect((await api.annotations.get({ query: { page: 1, pageSize: 20 } })).data?.total).toBe(0);
    expect(
      (await api.items.get({ query: { page: 1, pageSize: 20, q: "heartbeat" } })).data?.items,
    ).toHaveLength(0);
  });

  test("rejects invalid annotation payloads and cascades item deletion", async () => {
    await uploadChapter();

    expect(
      (
        await api.items({ slug: "queues" }).annotations.post({
          kind: EAnnotationKind.HIGHLIGHT,
          quote: "   ",
        })
      ).status,
    ).toBe(422);

    expect(
      (
        await api.items({ slug: "queues" }).annotations.post({
          kind: EAnnotationKind.HIGHLIGHT,
          quote: "valid",
          videoName: "queues-ch1.mp4",
        })
      ).status,
    ).toBe(422);

    expect(
      (
        await api.items({ slug: "queues" }).annotations.post({
          kind: EAnnotationKind.BOOKMARK,
          timestampSeconds: 10,
        })
      ).status,
    ).toBe(422);

    expect(
      (
        await api.items({ slug: "queues" }).annotations.post({
          kind: EAnnotationKind.HIGHLIGHT,
          quote: "bad\0text",
        })
      ).status,
    ).toBe(422);

    const highlight = await api.items({ slug: "queues" }).annotations.post({
      kind: EAnnotationKind.HIGHLIGHT,
      quote: "Unique cascade phrase",
    });
    expect(highlight.status).toBe(200);

    await api.items({ slug: "queues" }).delete();
    expect((await api.annotations.get({ query: { page: 1, pageSize: 20 } })).data?.total).toBe(0);
    expect(
      (await api.items.get({ query: { page: 1, pageSize: 20, q: "Unique cascade phrase" } })).data
        ?.items,
    ).toHaveLength(0);
  });
});
