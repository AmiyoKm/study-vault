import { describe, expect, test } from "bun:test";

import { CaptionsIcon, FileCodeIcon, FileIcon, FileVideoIcon } from "lucide-react";

import { findFileIcon, formatFileSize } from "@/components/form/FileField/FileField.helpers.ts";

describe("file field", () => {
  test.each([
    [0, "0 B"],
    [999, "999 B"],
    [1000, "1 kB"],
    [77_400, "77 kB"],
    [999_999, "1 MB"],
    [24_600_000, "25 MB"],
    [5_000_000_000_000, "5000 GB"],
  ])("shows %d bytes as %s", (bytes, text) => {
    expect(formatFileSize(bytes)).toBe(text);
  });

  test("shows an icon for the file type", () => {
    expect(findFileIcon("day-05.html")).toBe(FileCodeIcon);
    expect(findFileIcon("Clip.MP4")).toBe(FileVideoIcon);
    expect(findFileIcon("clip.vtt")).toBe(CaptionsIcon);
    expect(findFileIcon("notes")).toBe(FileIcon);
  });
});
