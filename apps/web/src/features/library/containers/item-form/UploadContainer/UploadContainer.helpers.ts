import {
  CHAPTER_SIZE_MAX,
  ITEM_SLUG_MAX,
  MEDIA_NAME_PATTERN,
  MEDIA_SIZE_MAX,
  VTT_SIZE_MAX,
} from "@/api/items/items.constants.ts";
import { isChapterFile, toChapterSlug } from "@/api/items/items.helpers.ts";
import {
  MEDIA_FILE,
  VTT_FILE,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.constants.ts";
import { EUploadMessages } from "@/features/library/containers/item-form/UploadContainer/UploadContainer.enums.ts";
import type { IUploadFiles } from "@/features/library/containers/item-form/UploadContainer/UploadContainer.interfaces.ts";

function isMedia({ name }: File): boolean {
  return MEDIA_FILE.test(name);
}

function isInvalidMediaName(file: File): boolean {
  return isMedia(file) && !MEDIA_NAME_PATTERN.test(file.name);
}

function isTooLarge(file: File): boolean {
  if (isChapterFile(file)) {
    return file.size > CHAPTER_SIZE_MAX;
  }
  if (VTT_FILE.test(file.name)) {
    return file.size > VTT_SIZE_MAX;
  }
  return file.size > MEDIA_SIZE_MAX;
}

export function splitUploadFiles(files: File[]): IUploadFiles {
  return { html: files.find(isChapterFile), media: files.filter(isMedia) };
}

export function findUploadProblem(files: File[]): string | null {
  const unknown = files.find((file) => !(isChapterFile(file) || isMedia(file)));
  if (unknown) {
    return `${EUploadMessages.WRONG_TYPE} ${unknown.name}`;
  }
  const badName = files.find(isInvalidMediaName);
  if (badName) {
    return `${EUploadMessages.INVALID_MEDIA_NAME} ${badName.name}`;
  }
  const empty = files.find(({ size }) => size === 0);
  if (empty) {
    return `${EUploadMessages.EMPTY_FILE} ${empty.name}`;
  }
  const large = files.find(isTooLarge);
  if (large) {
    return `${EUploadMessages.TOO_LARGE} ${large.name}`;
  }
  const chapters = files.filter(isChapterFile);
  if (chapters.length !== 1) {
    return EUploadMessages.ONE_CHAPTER;
  }
  const [chapter] = chapters;
  if (chapter && toChapterSlug(chapter).length > ITEM_SLUG_MAX) {
    return `${EUploadMessages.SLUG_TOO_LONG} ${chapter.name}`;
  }
  return null;
}
