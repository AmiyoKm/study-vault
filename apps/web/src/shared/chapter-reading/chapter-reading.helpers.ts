import {
  READING_LINE,
  SECTION_SELECTOR,
} from "@/shared/chapter-reading/chapter-reading.constants.ts";
import type { ISectionDocument } from "@/shared/chapter-reading/chapter-reading.interfaces.ts";

export function findSectionInView(chapter: ISectionDocument | null): string {
  const height = chapter?.defaultView?.innerHeight;
  if (!(chapter && height)) {
    return "";
  }
  const section = Array.from(chapter.querySelectorAll(SECTION_SELECTOR)).findLast(
    (heading) => heading.getBoundingClientRect().top <= height * READING_LINE,
  );
  return section?.id ?? "";
}
