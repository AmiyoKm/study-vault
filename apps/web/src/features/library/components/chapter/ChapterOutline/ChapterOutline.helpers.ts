import { ITEM_COMPLETE_PERCENT, ITEM_READ_PERCENT_MAX } from "@/api/items/items.constants.ts";
import {
  HEADING_LEVEL_MAIN,
  HEADING_LEVEL_SUB,
  READ_PERCENT_STEP,
  READ_SAVE_DEBOUNCE_MS,
  WHITESPACE_PATTERN,
} from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.constants.ts";
import type {
  IChapterHeading,
  IHeadingDocumentLike,
  IInitialAnchorInput,
  IMeasuredHeadingLike,
  IReadingDocumentLike,
  IReadingTrackerOptions,
  IReadProgress,
} from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";
import {
  BOTTOM_TOLERANCE_PX,
  READING_LINE,
  SECTION_SELECTOR,
} from "@/shared/chapter-reading/chapter-reading.constants.ts";

function toHeadingLevel(tagName: string): 2 | 3 {
  if (tagName.toUpperCase() === "H3") {
    return HEADING_LEVEL_SUB;
  }
  return HEADING_LEVEL_MAIN;
}

function readMetrics(chapter: IReadingDocumentLike) {
  const height = chapter.defaultView?.innerHeight ?? 0;
  const scrollHeight = Math.max(
    chapter.documentElement?.scrollHeight ?? 0,
    chapter.body?.scrollHeight ?? 0,
  );
  const scrollY = Math.max(
    chapter.defaultView?.scrollY ?? 0,
    chapter.documentElement?.scrollTop ?? 0,
    chapter.body?.scrollTop ?? 0,
  );
  return { height, scrollHeight, scrollY, scrollable: scrollHeight - height };
}

function computeReadPercent(scrollable: number, scrollY: number): number {
  if (scrollable <= 0) {
    return ITEM_READ_PERCENT_MAX;
  }
  const rawPercent = Math.round((scrollY / scrollable) * ITEM_READ_PERCENT_MAX);
  return Math.min(ITEM_READ_PERCENT_MAX, Math.max(0, rawPercent));
}

function shouldSaveProgress(previous: IReadProgress, next: IReadProgress): boolean {
  if (next.lastAnchor !== previous.lastAnchor) {
    return true;
  }
  if (next.readPercent - previous.readPercent >= READ_PERCENT_STEP) {
    return true;
  }
  return previous.readPercent < ITEM_COMPLETE_PERCENT && next.readPercent >= ITEM_COMPLETE_PERCENT;
}

function clampAnchor(anchor: string, fallback: string, maxAnchorLength?: number): string {
  if (maxAnchorLength !== undefined && anchor.length > maxAnchorLength) {
    return fallback;
  }
  return anchor;
}

function scheduleTimer(
  callback: () => void,
  debounceMs: number,
  schedule?: (callback: () => void) => () => void,
): () => void {
  if (!schedule) {
    const timer = setTimeout(callback, debounceMs);
    return () => clearTimeout(timer);
  }
  return schedule(callback);
}

function scheduleAnimationFrame(
  callback: () => void,
  scheduleFrame?: (callback: () => void) => () => void,
): () => void {
  if (!scheduleFrame) {
    const frameId = requestAnimationFrame(callback);
    return () => cancelAnimationFrame(frameId);
  }
  return scheduleFrame(callback);
}

function pickActiveHeading(headings: IMeasuredHeadingLike[], height: number, atBottom: boolean) {
  if (atBottom) {
    return headings.at(-1);
  }
  return headings.findLast(
    (element) => element.getBoundingClientRect().top <= height * READING_LINE,
  );
}

function createProgressFlusher(
  initial: IReadProgress,
  onProgress: (progress: IReadProgress) => void,
) {
  let saved: IReadProgress = { ...initial };
  let pending: IReadProgress | null = null;
  let cancelPending: (() => void) | null = null;

  function clearPending(): void {
    cancelPending?.();
    cancelPending = null;
  }

  function flush(): void {
    clearPending();
    if (!pending) {
      return;
    }
    const next = pending;
    pending = null;
    if (!shouldSaveProgress(saved, next)) {
      return;
    }
    saved = {
      lastAnchor: next.lastAnchor,
      readPercent: Math.max(saved.readPercent, next.readPercent),
    };
    onProgress(next);
  }

  function queue(measured: IReadProgress, debounceMs: number, options: IReadingTrackerOptions) {
    pending = {
      lastAnchor: clampAnchor(measured.lastAnchor, saved.lastAnchor, options.maxAnchorLength),
      readPercent: measured.readPercent,
    };
    clearPending();
    cancelPending = scheduleTimer(flush, debounceMs, options.schedule);
  }

  return { flush, queue };
}

export function extractHeadings(chapter: IHeadingDocumentLike | null): IChapterHeading[] {
  if (!chapter) {
    return [];
  }
  const result: IChapterHeading[] = [];
  for (const heading of chapter.querySelectorAll(SECTION_SELECTOR)) {
    const id = heading.id.trim();
    const text = (heading.textContent ?? "").replace(WHITESPACE_PATTERN, " ").trim();
    if (id && text) {
      result.push({ id, text, level: toHeadingLevel(heading.tagName) });
    }
  }
  return result;
}

export function resolveInitialAnchor({ hash, video, resumeAnchor }: IInitialAnchorInput): string {
  if (video) {
    return "";
  }
  if (hash) {
    return hash;
  }
  if (!resumeAnchor) {
    return "";
  }
  return `#${resumeAnchor}`;
}

export function readScrollProgress(chapter: IReadingDocumentLike | null): IReadProgress | null {
  if (!chapter?.defaultView) {
    return null;
  }
  const { height, scrollHeight, scrollY, scrollable } = readMetrics(chapter);
  if (height === 0 || scrollHeight === 0) {
    return null;
  }
  const headings = Array.from(chapter.querySelectorAll(SECTION_SELECTOR));
  const atBottom = scrollable > 0 && scrollY >= scrollable - BOTTOM_TOLERANCE_PX;
  const heading = pickActiveHeading(headings, height, atBottom);
  return {
    lastAnchor: heading?.id ?? "",
    readPercent: computeReadPercent(scrollable, scrollY),
  };
}

export function trackReading(
  chapter: IReadingDocumentLike | null,
  options: IReadingTrackerOptions,
): () => void {
  if (!chapter) {
    return () => undefined;
  }
  const debounceMs = options.debounceMs ?? READ_SAVE_DEBOUNCE_MS;
  const view = chapter.defaultView;
  const flusher = createProgressFlusher(
    { lastAnchor: options.initialAnchor, readPercent: options.initialPercent },
    options.onProgress,
  );
  let lastActive = options.initialAnchor;
  let cancelFrame: (() => void) | null = null;
  let isFrameScheduled = false;

  function processScroll(): void {
    isFrameScheduled = false;
    cancelFrame = null;
    const measured = readScrollProgress(chapter);
    if (!measured) {
      return;
    }
    if (measured.lastAnchor !== lastActive) {
      lastActive = measured.lastAnchor;
      options.onActiveAnchor(measured.lastAnchor);
    }
    flusher.queue(measured, debounceMs, options);
  }

  function handleScroll(): void {
    if (isFrameScheduled) {
      return;
    }
    isFrameScheduled = true;
    const cancel = scheduleAnimationFrame(processScroll, options.scheduleFrame);
    if (isFrameScheduled) {
      cancelFrame = cancel;
    }
  }

  chapter.addEventListener?.("scroll", handleScroll, { passive: true });
  view?.addEventListener?.("pagehide", flusher.flush);
  return () => {
    isFrameScheduled = false;
    cancelFrame?.();
    cancelFrame = null;
    flusher.flush();
    chapter.removeEventListener?.("scroll", handleScroll);
    view?.removeEventListener?.("pagehide", flusher.flush);
  };
}
