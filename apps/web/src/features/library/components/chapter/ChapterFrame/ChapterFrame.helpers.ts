import {
  DARK_SCHEME_QUERY,
  DIAGRAM_SELECTOR,
  HASH_PREFIX,
  INVERTED_LOOK,
  NATIVE_LOOK,
  PROGRESS_STEP_SECONDS,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.constants.ts";
import type {
  IChapterDocumentLike,
  IChapterLook,
  IMediaRuleLike,
  ISectionLookupDocument,
  IThemeDocumentLike,
  IVideoDocumentLike,
  IVideoElementLike,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";
import { ETheme } from "@/shared/theme/theme.enums.ts";
import { readTheme } from "@/shared/theme/theme.helpers.ts";
import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

function toFileName({ currentSrc }: IVideoElementLike): string {
  return decodeURIComponent(currentSrc.slice(currentSrc.lastIndexOf("/") + 1));
}

function isMediaRule(rule: object): rule is IMediaRuleLike {
  return "media" in rule && typeof rule.media === "object" && rule.media !== null;
}

function trackVideo(
  video: IVideoElementLike,
  view: IVideoDocumentLike["defaultView"],
  onProgress: (progress: IVideoProgress) => void,
): void {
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
  view?.addEventListener("pagehide", () => {
    if (!video.paused) {
      save();
    }
  });
}

function findThemeRules(chapter: IThemeDocumentLike): IMediaRuleLike[] {
  return Array.from(chapter.styleSheets)
    .filter(({ href }) => href === null)
    .flatMap(({ cssRules }) => Array.from(cssRules))
    .filter(isMediaRule)
    .filter(({ media }) => media.mediaText.includes(DARK_SCHEME_QUERY));
}

function toLook(isDark: boolean, theme: ETheme): IChapterLook {
  if (theme === ETheme.SYSTEM || isDark === (theme === ETheme.DARK)) {
    return NATIVE_LOOK;
  }
  return INVERTED_LOOK;
}

function applyThemeRules(chapter: IThemeDocumentLike, query: string): void {
  for (const { media } of findThemeRules(chapter)) {
    media.mediaText = query;
  }
}

export function chapterUrl(slug: string): string {
  return `/c/${slug}`;
}

export function isChapterDocument<TDocument extends IChapterDocumentLike>(
  chapter: TDocument | null,
): chapter is TDocument {
  if (!chapter) {
    return false;
  }
  return chapter.contentType === "text/html" && (chapter.body?.childElementCount ?? 0) > 0;
}

export function showSection(chapter: ISectionLookupDocument | null, hash: string): void {
  if (!(chapter && hash)) {
    return;
  }
  const id = decodeURIComponent(hash.replace(HASH_PREFIX, ""));
  if (id === "") {
    return;
  }
  const target = Array.from(chapter.querySelectorAll("[id]")).find((element) => element.id === id);
  target?.scrollIntoView({ block: "start" });
}

export function showVideo(
  chapter: Pick<IVideoDocumentLike, "querySelectorAll"> | null,
  { video: name, time = 0 }: IVideoTarget,
): void {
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
  chapter: IVideoDocumentLike | null,
  onProgress: (progress: IVideoProgress) => void,
): void {
  const view = chapter?.defaultView ?? null;
  for (const video of chapter?.querySelectorAll("video") ?? []) {
    trackVideo(video, view, onProgress);
  }
}

export function applyTheme(chapter: IThemeDocumentLike | null, theme: ETheme): void {
  const view = chapter?.defaultView;
  if (!view) {
    return;
  }
  const { query, diagramFilter } = toLook(view.matchMedia(DARK_SCHEME_QUERY).matches, theme);
  applyThemeRules(chapter, query);
  for (const diagram of chapter.querySelectorAll(DIAGRAM_SELECTOR)) {
    diagram.style.filter = diagramFilter;
  }
}

export function followTheme(chapter: IThemeDocumentLike | null): void {
  const view = chapter?.defaultView;
  if (!view) {
    return;
  }
  applyTheme(chapter, readTheme());
  const hasDiagram = chapter.querySelector(DIAGRAM_SELECTOR) !== null;
  view.matchMedia(DARK_SCHEME_QUERY).addEventListener("change", () => {
    const theme = readTheme();
    const isSystem = theme === ETheme.SYSTEM;
    if (!isSystem) {
      const { query } = toLook(view.matchMedia(DARK_SCHEME_QUERY).matches, theme);
      applyThemeRules(chapter, query);
      return;
    }
    if (!hasDiagram) {
      applyTheme(chapter, theme);
      return;
    }
    view.location.reload();
  });
}
