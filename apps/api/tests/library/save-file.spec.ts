import { beforeEach, describe, expect, mock, test } from "bun:test";

import { saveFile } from "#api/modules/library/application/file/save-file.use-case";
import type { ISaveFileDependencies } from "#api/modules/library/domain/file/file.interfaces";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import type { IFileBucket } from "#api/modules/library/infrastructure/file/file.interfaces";
import { createFileStorage } from "#api/modules/library/infrastructure/file/file.storage";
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
    expect(response.headers.get("cache-control")).toBe("private, no-cache");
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
    const { response, data } = await readVideo({ range: "bytes=2-5", "if-range": '"old"' });

    expect(response.status).toBe(200);
    expect(String(data)).toBe("abcdefghij");
  });

  test("keeps the range when If-Range matches the current ETag", async () => {
    const { response: initial } = await readVideo();
    const etag = initial.headers.get("etag") ?? "";
    const { response, data } = await readVideo({ range: "bytes=2-5", "if-range": etag });

    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 2-5/10");
    expect(String(data)).toBe("cdef");
  });

  test("returns 304 when If-None-Match matches the current ETag", async () => {
    const { response: initial } = await readVideo();
    const etag = initial.headers.get("etag") ?? "";
    const { response } = await readVideo({ "if-none-match": etag });

    expect(response.status).toBe(304);
    expect(response.headers.get("etag")).toBe(etag);
    expect(response.headers.get("cache-control")).toBe("private, no-cache");
  });
});

describe("fileStorage and saveFile edge cases", () => {
  test("maps R2 error 10039 to INVALID_RANGE", async () => {
    const bucket: IFileBucket = {
      put: mock(() => Promise.resolve(null)),
      get: mock(() => Promise.reject(new Error("The requested range is not satisfiable (10039)"))),
      head: mock(() => Promise.resolve(null)),
      delete: mock(() => Promise.resolve()),
    };
    const storage = createFileStorage(bucket);

    await expect(
      storage.readVideo("queues-ch1.mp4", {
        range: new Headers({ Range: "bytes=50-60" }),
        ifRange: null,
        ifNoneMatch: null,
      }),
    ).rejects.toThrow(ELibraryErrors.INVALID_RANGE);
  });

  test("deletes the uploaded video if the item stops owning it during upload", async () => {
    const removeVideos = mock(() => Promise.resolve());
    const findNames = mock().mockResolvedValueOnce(["queues-ch1.mp4"]).mockResolvedValueOnce([]);
    const library: ISaveFileDependencies = {
      items: {
        findBySlug: mock(() =>
          Promise.resolve({
            id: 1,
            slug: "queues",
            title: "Queues",
            topic: "Queues",
            isSaved: false,
            lastAnchor: "",
            readPercent: 0,
            isCompleted: false,
            labels: [],
          }),
        ),
      },
      videos: {
        findNames,
        replaceSubtitles: mock(() => Promise.resolve()),
      },
      files: {
        putVideo: mock(() => Promise.resolve()),
        removeVideos,
      },
    };

    await expect(
      saveFile(library, {
        slug: "queues",
        name: "queues-ch1.mp4",
        size: 5,
        body: new Blob(["video"]).stream(),
      }),
    ).rejects.toThrow(ELibraryErrors.FILE_NOT_IN_CHAPTER);
    expect(removeVideos).toHaveBeenCalledWith(["queues-ch1.mp4"]);
  });
});
