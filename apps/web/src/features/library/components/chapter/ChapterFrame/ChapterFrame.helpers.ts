import {
  DARK_SCHEME_QUERY,
  DIAGRAM_SELECTOR,
  PROGRESS_STEP_SECONDS,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.constants.ts";
import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

function toFileName({ currentSrc }: HTMLVideoElement): string {
  return decodeURIComponent(currentSrc.slice(currentSrc.lastIndexOf("/") + 1));
}

function trackVideo(video: HTMLVideoElement, onProgress: (progress: IVideoProgress) => void): void {
  let savedSeconds = 0;

  function save(): void {
    savedSeconds = video.currentTime;
    onProgress({
      fileName: toFileName(video),
      resumeSeconds: Math.floor(video.currentTime),
      durationSeconds: Math.ceil(video.duration),
    });
  }

  video.addEventListener("pause", save);
  video.addEventListener("timeupdate", () => {
    if (!video.paused && Math.abs(video.currentTime - savedSeconds) >= PROGRESS_STEP_SECONDS) {
      save();
    }
  });
}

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

export function trackVideos(
  chapter: Document | null,
  onProgress: (progress: IVideoProgress) => void,
): void {
  for (const video of chapter?.querySelectorAll("video") ?? []) {
    trackVideo(video, onProgress);
  }
}

export function followTheme(chapter: Document | null): void {
  const view = chapter?.defaultView;
  if (!(view && chapter.querySelector(DIAGRAM_SELECTOR))) {
    return;
  }
  view
    .matchMedia(DARK_SCHEME_QUERY)
    .addEventListener("change", () => view.location.reload(), { once: true });
}
