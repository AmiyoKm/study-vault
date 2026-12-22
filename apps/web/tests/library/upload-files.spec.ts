import { describe, expect, test } from "bun:test";

import {
  findUploadProblem,
  splitUploadFiles,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.helpers.ts";

function fileOf(name: string, size = 1): File {
  return Object.defineProperty(new File([], name), "size", { value: size });
}

describe("findUploadProblem", () => {
  test("accepts one chapter with media", () => {
    const files = [fileOf("day-05.html"), fileOf("a.mp4", 100_000_000), fileOf("a.vtt")];

    expect(findUploadProblem(files)).toBeNull();
  });

  test("asks for one chapter when there is none or more than one", () => {
    expect(findUploadProblem([fileOf("a.mp4")])).toBe("Choose one HTML file.");
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.htm")])).toBe("Choose one HTML file.");
  });

  test("names a file that is too large", () => {
    expect(findUploadProblem([fileOf("a.html"), fileOf("b.mp4", 100_000_001)])).toContain("b.mp4");
    expect(findUploadProblem([fileOf("a.html", 1_048_577)])).toContain("a.html");
  });

  test("names a file of a wrong type", () => {
    expect(findUploadProblem([fileOf("a.html"), fileOf("notes.pdf")])).toContain("notes.pdf");
  });
});

describe("splitUploadFiles", () => {
  test("separates the chapter from its media", () => {
    const [video, chapter, words] = [fileOf("a.MP4"), fileOf("Day-05.HTML"), fileOf("a.vtt")];

    expect(splitUploadFiles([video, chapter, words])).toEqual({
      html: chapter,
      media: [video, words],
    });
  });
});
