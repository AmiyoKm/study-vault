import {
  DARK_SCHEME_QUERY,
  DIAGRAM_SELECTOR,
  INVERTED_LOOK,
  NATIVE_LOOK,
  PROGRESS_STEP_SECONDS,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.constants.ts";
import type { IChapterLook } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";
import { ETheme } from "@/shared/theme/theme.enums.ts";
import { readTheme } from "@/shared/theme/theme.helpers.ts";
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

function findThemeRules(chapter: Document): CSSMediaRule[] {
  return Array.from(chapter.styleSheets)
    .filter(({ href }) => href === null)
    .flatMap(({ cssRules }) => Array.from(cssRules))
    .filter((rule): rule is CSSMediaRule => "media" in rule)
    .filter(({ media }) => media.mediaText.includes(DARK_SCHEME_QUERY));
}

function toLook(isDark: boolean, theme: ETheme): IChapterLook {
  if (theme === ETheme.SYSTEM || isDark === (theme === ETheme.DARK)) {
    return NATIVE_LOOK;
  }
  return INVERTED_LOOK;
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

export function applyTheme(chapter: Document | null, theme: ETheme): void {
  const view = chapter?.defaultView;
  if (!view) {
    return;
  }
  const { query, diagramFilter } = toLook(view.matchMedia(DARK_SCHEME_QUERY).matches, theme);
  for (const { media } of findThemeRules(chapter)) {
    media.mediaText = query;
  }
  for (const diagram of chapter.querySelectorAll<HTMLElement>(DIAGRAM_SELECTOR)) {
    diagram.style.filter = diagramFilter;
  }
}

export function followTheme(chapter: Document | null): void {
  const view = chapter?.defaultView;
  if (!view) {
    return;
  }
  applyTheme(chapter, readTheme());
  const hasDiagram = chapter.querySelector(DIAGRAM_SELECTOR) !== null;
  view.matchMedia(DARK_SCHEME_QUERY).addEventListener("change", () => {
    if (!hasDiagram) {
      applyTheme(chapter, readTheme());
      return;
    }
    view.location.reload();
  });
}
