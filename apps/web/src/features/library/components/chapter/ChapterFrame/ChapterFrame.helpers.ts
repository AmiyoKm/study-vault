import {
  DARK_SCHEME_QUERY,
  DIAGRAM_SELECTOR,
  HASH_PREFIX,
  INVERTED_DIAGRAM_FILTER,
  INVERTED_SCHEME_QUERY,
  PROGRESS_STEP_SECONDS,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.constants.ts";
import type {
  IChapterDocumentLike,
  IMediaRuleLike,
  ISectionLookupDocument,
  IThemeDocumentLike,
  IVideoDocumentLike,
  IVideoElementLike,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.interfaces.ts";
import { ETheme } from "@/shared/theme/theme.enums.ts";
import { readTheme } from "@/shared/theme/theme.helpers.ts";
import { decodeText } from "@/shared/url-params/url-params.helpers.ts";
import type { IVideoProgress, IVideoTarget } from "@/shared/video/video.interfaces.ts";

function toFileName({ currentSrc }: IVideoElementLike): string {
  return decodeText(currentSrc.slice(currentSrc.lastIndexOf("/") + 1));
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

function wantsDark(theme: ETheme, isDark: boolean): boolean {
  if (theme === ETheme.SYSTEM) {
    return isDark;
  }
  return theme === ETheme.DARK;
}

function toSchemeQuery(isNative: boolean) {
  if (isNative) {
    return DARK_SCHEME_QUERY;
  }
  return INVERTED_SCHEME_QUERY;
}

function toDiagramFilter(isNative: boolean) {
  if (isNative) {
    return "none";
  }
  return INVERTED_DIAGRAM_FILTER;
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
  const id = decodeText(hash.replace(HASH_PREFIX, ""));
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

export function isSystemDark(chapter: IThemeDocumentLike): boolean {
  return chapter.defaultView?.matchMedia(DARK_SCHEME_QUERY).matches ?? false;
}

export function applyTheme(
  chapter: IThemeDocumentLike | null,
  theme: ETheme,
  wasDarkAtLoad: boolean,
): void {
  if (!chapter) {
    return;
  }
  const isDarkNow = isSystemDark(chapter);
  const isDark = wantsDark(theme, isDarkNow);
  const query = toSchemeQuery(isDark === isDarkNow);
  const diagramFilter = toDiagramFilter(isDark === wasDarkAtLoad);
  for (const { media } of findThemeRules(chapter)) {
    media.mediaText = query;
  }
  for (const { style } of chapter.querySelectorAll(DIAGRAM_SELECTOR)) {
    style.filter = diagramFilter;
  }
}

export function followTheme(chapter: IThemeDocumentLike, wasDarkAtLoad: boolean): void {
  applyTheme(chapter, readTheme(), wasDarkAtLoad);
  chapter.defaultView
    ?.matchMedia(DARK_SCHEME_QUERY)
    .addEventListener("change", () => applyTheme(chapter, readTheme(), wasDarkAtLoad));
}
