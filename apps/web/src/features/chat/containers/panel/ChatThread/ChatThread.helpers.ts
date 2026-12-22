import {
  READING_LINE,
  SECTION_SELECTOR,
} from "@/features/chat/containers/panel/ChatThread/ChatThread.constants.ts";

export function findSectionInView(chapter: Document | null): string {
  const height = chapter?.defaultView?.innerHeight;
  if (!(chapter && height)) {
    return "";
  }
  const section = Array.from(chapter.querySelectorAll(SECTION_SELECTOR)).findLast(
    (heading) => heading.getBoundingClientRect().top <= height * READING_LINE,
  );
  return section?.id ?? "";
}
