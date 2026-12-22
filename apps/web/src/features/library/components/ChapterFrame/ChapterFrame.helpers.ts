import type { IVideoTarget } from "@/features/library/components/ChapterFrame/ChapterFrame.interfaces.ts";

export function chapterUrl(slug: string, hash: string): string {
  if (hash === "") {
    return `/c/${slug}`;
  }
  return `/c/${slug}#${hash}`;
}

export function showVideo(chapter: Document | null, { video: name, time = 0 }: IVideoTarget): void {
  if (!(chapter && name)) {
    return;
  }
  const video = Array.from(chapter.querySelectorAll("video")).find(({ currentSrc, src }) =>
    [currentSrc, src].some((url) => url.endsWith(`/${name}`)),
  );
  if (!video) {
    return;
  }
  video.currentTime = time;
  video.scrollIntoView({ block: "center" });
}
