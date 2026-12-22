import { CHAPTER_SIZE_MAX, MEDIA_SIZE_MAX } from "@/api/items/items.constants.ts";
import {
  HTML_FILE,
  MEDIA_FILE,
} from "@/features/library/containers/item-form/UploadContainer/UploadContainer.constants.ts";
import { EUploadMessages } from "@/features/library/containers/item-form/UploadContainer/UploadContainer.enums.ts";
import type { IUploadFiles } from "@/features/library/containers/item-form/UploadContainer/UploadContainer.interfaces.ts";

function isHtml({ name }: File): boolean {
  return HTML_FILE.test(name);
}

function isMedia({ name }: File): boolean {
  return MEDIA_FILE.test(name);
}

function isTooLarge(file: File): boolean {
  return file.size > MEDIA_SIZE_MAX || (isHtml(file) && file.size > CHAPTER_SIZE_MAX);
}

export function splitUploadFiles(files: File[]): IUploadFiles {
  return { html: files.find(isHtml), media: files.filter(isMedia) };
}

export function findUploadProblem(files: File[]): string | null {
  const unknown = files.find((file) => !(isHtml(file) || isMedia(file)));
  if (unknown) {
    return `${EUploadMessages.WRONG_TYPE} ${unknown.name}`;
  }
  const large = files.find(isTooLarge);
  if (large) {
    return `${EUploadMessages.TOO_LARGE} ${large.name}`;
  }
  if (files.filter(isHtml).length !== 1) {
    return EUploadMessages.ONE_CHAPTER;
  }
  return null;
}
