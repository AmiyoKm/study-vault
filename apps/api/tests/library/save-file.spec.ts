import { beforeEach, describe, expect, test } from "bun:test";

import { SUBTITLES } from "#api-tests/library/library.constants";
import {
  client,
  resetLibrary,
  uploadChapter,
  uploadFile,
} from "#api-tests/library/library.fixtures";

function readVideo(headers: Record<string, string> = {}) {
  return client.media({ name: "queues-ch1.mp4" }).get({ headers });
}

describe("PUT /api/items/:slug/files/:name", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter();
  });

  test("stores a video that the chapter uses", async () => {
    const { status } = await uploadFile("queues", "queues-ch1.mp4", "abcdefghij");
    const { response } = await readVideo();

    expect(status).toBe(204);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("video/mp4");
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.headers.get("content-length")).toBe("10");
  });

  test.each([
    ["other.mp4", "video"],
    ["other.vtt", SUBTITLES],
    ["queues-ch1.exe", "video"],
    ["queues-ch1.vtt", "not subtitles"],
    ["queues-ch1.mp4", ""],
  ])("refuses %s with bad content or name", async (name, content) => {
    expect((await uploadFile("queues", name, content)).status).toBe(422);
  });

  test("returns 404 for an unknown item", async () => {
    expect((await uploadFile("unknown", "queues-ch1.mp4", "video")).status).toBe(404);
  });

  test("refuses a video over 100 MB", async () => {
    const video = new Uint8Array(100_000_001);

    expect((await uploadFile("queues", "queues-ch1.mp4", video)).status).toBe(422);
  });
});

describe("GET /media/:name", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter();
    await uploadFile("queues", "queues-ch1.mp4", "abcdefghij");
  });

  test.each([
    ["bytes=2-5", "bytes 2-5/10", "cdef"],
    ["bytes=0-", "bytes 0-9/10", "abcdefghij"],
    ["bytes=7-", "bytes 7-9/10", "hij"],
    ["bytes=-3", "bytes 7-9/10", "hij"],
  ])("serves the range %s", async (range, contentRange, text) => {
    const { response, data } = await readVideo({ range });

    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe(contentRange);
    expect(response.headers.get("content-length")).toBe(String(text.length));
    expect(String(data)).toBe(text);
  });

  test("does not fail for a range after the end of the video", async () => {
    expect([206, 416]).toContain((await readVideo({ range: "bytes=50-60" })).status);
  });

  test("sends the full video when the reader checks an older version", async () => {
    const { response } = await readVideo({ range: "bytes=2-5", "if-range": '"old"' });

    expect(response.status).toBe(200);
  });
});
