import { afterEach, describe, expect, spyOn, test } from "bun:test";

import { ITEM_PAGE_SIZE } from "@/api/items/items.constants.ts";
import { toItemQuery, uploadItem } from "@/api/items/items.helpers.ts";
import { ApiError } from "@/shared/http/http.helpers.ts";

function fakeFetch(
  handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
): typeof fetch {
  return Object.assign(handler, { preconnect: globalThis.fetch.preconnect });
}

describe("toItemQuery", () => {
  test("sets default pagination and omits unset filters", () => {
    expect(toItemQuery({})).toEqual({ page: 1, pageSize: ITEM_PAGE_SIZE });
  });

  test("includes active filters", () => {
    expect(
      toItemQuery({ q: "kafka", topic: "systems", label: "queues", isSaved: true, page: 3 }),
    ).toEqual({
      page: 3,
      pageSize: ITEM_PAGE_SIZE,
      q: "kafka",
      topic: "systems",
      label: "queues",
      isSaved: true,
    });
  });
});

describe("uploadItem", () => {
  let fetchSpy: ReturnType<typeof spyOn> | null = null;

  afterEach(() => {
    fetchSpy?.mockRestore();
    fetchSpy = null;
  });

  test("uploads the HTML first and then each media file in order", async () => {
    const requests: string[] = [];
    const starts: number[] = [];

    fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
      fakeFetch((input, init) => {
        const url = new URL(String(input));
        requests.push(`${init?.method ?? "GET"} ${url.pathname}`);
        if (url.pathname === "/api/items") {
          return Promise.resolve(
            new Response(JSON.stringify({ slug: "day-05" }), {
              status: 201,
              headers: { "content-type": "application/json" },
            }),
          );
        }
        return Promise.resolve(new Response(null, { status: 204 }));
      }),
    );

    const html = new File(["<h1>Hi</h1>"], "day-05.html");
    const mp4 = new File(["video"], "clip.mp4");
    const vtt = new File(["WEBVTT"], "clip.vtt");

    await uploadItem({
      html,
      media: [mp4, vtt],
      fields: { title: "Day 5", topic: "go", labels: ["basics"] },
      onFileStart: (number) => starts.push(number),
    });

    expect(starts).toEqual([1, 2, 3]);
    expect(requests).toEqual([
      "POST /api/items",
      "PUT /api/items/day-05/files/clip.mp4",
      "PUT /api/items/day-05/files/clip.vtt",
    ]);
  });

  test("prefixes media upload errors with the file name", async () => {
    const starts: number[] = [];

    fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
      fakeFetch((input) => {
        const url = new URL(String(input));
        if (url.pathname === "/api/items") {
          return Promise.resolve(
            new Response(JSON.stringify({ slug: "day-05" }), {
              status: 201,
              headers: { "content-type": "application/json" },
            }),
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify({ message: "Bad name" }), {
            status: 422,
            headers: { "content-type": "application/json" },
          }),
        );
      }),
    );

    const html = new File(["<h1>Hi</h1>"], "day-05.html");
    const mp4 = new File(["video"], "bad.mp4");

    await expect(
      uploadItem({
        html,
        media: [mp4],
        fields: { title: "", topic: "", labels: [] },
        onFileStart: (number) => starts.push(number),
      }),
    ).rejects.toMatchObject({
      name: ApiError.name,
      status: 422,
      message: "bad.mp4: Bad name",
    });
    expect(starts).toEqual([1, 2]);
  });
});
