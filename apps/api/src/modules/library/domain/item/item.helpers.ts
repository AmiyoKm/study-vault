import {
  HTML_EXTENSION_PATTERN,
  ITEM_COMPLETE_PERCENT,
  ITEM_LABEL_MAX,
  SLUG_SEPARATOR_PATTERN,
  SLUG_TRIM_PATTERN,
} from "#api/modules/library/domain/item/item.constants";
import { ELibraryErrors } from "#api/modules/library/domain/library/library.enums";
import { LibraryError } from "#api/modules/library/domain/library/library.errors";

export function isHtmlFileName(fileName: string): boolean {
  return HTML_EXTENSION_PATTERN.test(fileName);
}
export function toSlug(fileName: string): string {
  return fileName
    .replace(HTML_EXTENSION_PATTERN, "")
    .toLowerCase()
    .replace(SLUG_SEPARATOR_PATTERN, "-")
    .replace(SLUG_TRIM_PATTERN, "");
}
export function normalizeLabels(labels: string[]): string[] {
  const normalized = [...new Set(labels.map((label) => label.trim().toLowerCase()))].filter(
    Boolean,
  );
  if (normalized.some((label) => label.length > ITEM_LABEL_MAX)) {
    throw new LibraryError(ELibraryErrors.INVALID_LABEL);
  }
  return normalized;
}
export function isChapterNearEnd(readPercent: number): boolean {
  return readPercent >= ITEM_COMPLETE_PERCENT;
}
