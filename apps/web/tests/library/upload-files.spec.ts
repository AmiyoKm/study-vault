import { describe, expect, test } from "bun:test";

import {
  CHAPTER_SIZE_MAX,
  ITEM_SLUG_MAX,
  MEDIA_SIZE_MAX,
  VTT_SIZE_MAX,
} from "@/api/items/items.constants.ts";
import {
  findUploadProblem,
  splitUploadFiles,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.helpers.ts";

function fileOf(name: string, size = 1): File {
  return Object.defineProperty(new File([], name), "size", { value: size });
}

describe("findUploadProblem", () => {
  test("accepts one chapter with valid media at exact size limits", () => {
    const files = [
      fileOf("day-05.html", CHAPTER_SIZE_MAX),
      fileOf("a.mp4", MEDIA_SIZE_MAX),
      fileOf("a.vtt", VTT_SIZE_MAX),
    ];

    expect(findUploadProblem(files)).toBeNull();
  });

  test("asks for one chapter when there is none or more than one", () => {
    expect(findUploadProblem([fileOf("a.mp4")])).toBe("Choose one HTML file.");
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.htm")])).toBe("Choose one HTML file.");
  });

  test("rejects empty HTML and media files", () => {
    expect(findUploadProblem([fileOf("a.html", 0)])).toContain("a.html");
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.mp4", 0)])).toContain("b.mp4");
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.vtt", 0)])).toContain("b.vtt");
  });

  test("rejects files one byte over each size limit", () => {
    expect(findUploadProblem([fileOf("a.html", CHAPTER_SIZE_MAX + 1)])).toContain("a.html");
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.vtt", VTT_SIZE_MAX + 1)])).toContain(
      "b.vtt",
    );
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.mp4", MEDIA_SIZE_MAX + 1)])).toContain(
      "b.mp4",
    );
  });

  test("rejects invalid media file names", () => {
    expect(findUploadProblem([fileOf("a.html"), fileOf("my video.mp4")])).toContain("my video.mp4");
    expect(findUploadProblem([fileOf("a.html"), fileOf("A.MP4")])).toContain("A.MP4");
    expect(findUploadProblem([fileOf("a.html"), fileOf(".hidden.vtt")])).toContain(".hidden.vtt");
  });

  test("enforces the chapter slug length limit", () => {
    const atLimit = `${"a".repeat(ITEM_SLUG_MAX)}.html`;
    const overLimit = `${"a".repeat(ITEM_SLUG_MAX + 1)}.html`;

    expect(findUploadProblem([fileOf(atLimit)])).toBeNull();
    expect(findUploadProblem([fileOf(overLimit)])).toContain(overLimit);
  });

  test("names a file of a wrong type", () => {
    expect(findUploadProblem([fileOf("a.html"), fileOf("notes.pdf")])).toContain("notes.pdf");
  });
});

describe("splitUploadFiles", () => {
  test("separates the chapter from its media", () => {
    const [video, chapter, words] = [fileOf("a.mp4"), fileOf("Day-05.HTML"), fileOf("a.vtt")];

    expect(splitUploadFiles([video, chapter, words])).toEqual({
      html: chapter,
      media: [video, words],
    });
  });
});
