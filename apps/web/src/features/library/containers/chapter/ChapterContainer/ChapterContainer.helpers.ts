import { useLocation, useParams, useRouter, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import { ITEM_ANCHOR_MAX, ITEM_READ_PERCENT_MAX } from "@/api/items/items.constants.ts";
import { useSaveItemProgress, useVisitItem } from "@/api/items/items.mutations.ts";
import { useItem } from "@/api/items/items.queries.ts";
import { useSaveVideoProgress } from "@/api/videos/videos.mutations.ts";
import {
  applyTheme,
  followTheme,
  isChapterDocument,
  isSystemDark,
  showSection,
  showVideo,
  trackVideos,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import {
  extractHeadings,
  readScrollProgress,
  resolveInitialAnchor,
  trackReading,
} from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.helpers.ts";
import type { IReadProgress } from "@/features/library/components/chapter/ChapterOutline/ChapterOutline.interfaces.ts";
import { EChapterPanel } from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.enums.ts";
import type {
  IChapterFrameState,
  IChapterSyncParams,
  ILoadDocumentOptions,
} from "@/features/library/containers/chapter/ChapterContainer/ChapterContainer.interfaces.ts";
import { ApiError } from "@/shared/http/http.helpers.ts";
import { useTheme } from "@/shared/theme/theme.helpers.ts";

function useNavigationCount(): number {
  const router = useRouter();
  const [count, setCount] = useState(0);
  useEffect(
    () => router.subscribe("onResolved", () => setCount((previous) => previous + 1)),
    [router],
  );
  return count;
}

function resolveLoadedChapter(
  chapterState: { slug: string; doc: Document } | null,
  slug: string,
): Document | null {
  if (chapterState?.slug === slug) {
    return chapterState.doc;
  }
  return null;
}

function useChapterFrame(slug: string): IChapterFrameState {
  const [chapterState, setChapterState] = useState<{ slug: string; doc: Document } | null>(null);
  const [failedSlug, setFailedSlug] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const visitedSlug = useRef<string | null>(null);
  const { mutate: visit } = useVisitItem();
  const chapter = resolveLoadedChapter(chapterState, slug);

  function handleLoad(loaded: Document | null) {
    if (!isChapterDocument(loaded)) {
      setChapterState(null);
      setFailedSlug(slug);
      return;
    }
    setFailedSlug(null);
    setChapterState({ slug, doc: loaded });
    if (visitedSlug.current !== slug) {
      visitedSlug.current = slug;
      visit(slug);
    }
  }

  function retry() {
    setFailedSlug(null);
    setAttempt((previous) => previous + 1);
  }

  return { chapter, attempt, hasFailed: failedSlug === slug, handleLoad, retry };
}

function resolveActiveAnchor(
  anchorState: { slug: string; anchor: string | null },
  slug: string,
  lastAnchor: string,
): string {
  if (anchorState.slug === slug && anchorState.anchor !== null) {
    return anchorState.anchor;
  }
  return lastAnchor;
}

function useChapterReading(slug: string, chapter: Document | null, lastAnchor: string) {
  const [anchorState, setAnchorState] = useState<{ slug: string; anchor: string | null }>({
    slug: "",
    anchor: null,
  });
  const [outlineState, setOutlineState] = useState({ slug: "", open: false });
  const { mutate: saveItemProgress } = useSaveItemProgress();
  const headings = useMemo(() => extractHeadings(chapter), [chapter]);
  const setActiveAnchor = useCallback((anchor: string) => setAnchorState({ slug, anchor }), [slug]);
  const handleReadProgress = useCallback(
    (progress: IReadProgress) => saveItemProgress({ slug, ...progress }),
    [saveItemProgress, slug],
  );
  const handleSelectHeading = useCallback(
    (id: string) => {
      setAnchorState({ slug, anchor: id });
      showSection(chapter, `#${id}`);
    },
    [chapter, slug],
  );
  const activeAnchor = resolveActiveAnchor(anchorState, slug, lastAnchor);
  const isOutlineOpen = outlineState.slug === slug && outlineState.open;
  const closeOutline = useCallback(() => setOutlineState({ slug, open: false }), [slug]);
  const toggleOutline = useCallback(
    () => setOutlineState((prev) => ({ slug, open: !(prev.slug === slug && prev.open) })),
    [slug],
  );
  return {
    headings,
    activeAnchor,
    isOutlineOpen,
    setActiveAnchor,
    handleReadProgress,
    handleSelectHeading,
    closeOutline,
    toggleOutline,
  };
}

function toDisplayReadPercent(isCompleted: boolean, readPercent: number): number {
  if (isCompleted) {
    return ITEM_READ_PERCENT_MAX;
  }
  return readPercent;
}

function resolveTrackerAnchor(
  hasDeepLink: boolean,
  savedAnchor: string,
  fallbackAnchor: string,
): string {
  if (hasDeepLink || !savedAnchor) {
    return fallbackAnchor;
  }
  return savedAnchor;
}

function useChapterSync(
  frameRef: React.RefObject<HTMLIFrameElement | null>,
  chapter: Document | null,
  params: IChapterSyncParams,
) {
  const wasDarkAtLoad = useRef(false);
  const theme = useTheme();
  const hasDeepLink = Boolean(params.hash || params.video);
  const latestRef = useRef({
    onProgress: params.onProgress,
    onAnchor: params.onAnchor,
    anchor: params.lastAnchor,
    percent: params.readPercent,
    hasDeepLink,
  });
  useEffect(() => {
    latestRef.current = {
      onProgress: params.onProgress,
      onAnchor: params.onAnchor,
      anchor: params.lastAnchor,
      percent: params.readPercent,
      hasDeepLink,
    };
  }, [params.onProgress, params.onAnchor, params.lastAnchor, params.readPercent, hasDeepLink]);
  useEffect(
    () => applyTheme(frameRef.current?.contentDocument ?? null, theme, wasDarkAtLoad.current),
    [frameRef, theme],
  );
  useEffect(() => {
    if (params.navigationCount === 0 || !chapter) {
      return;
    }
    if (!params.video) {
      showSection(chapter, params.hash);
      return;
    }
    showVideo(chapter, { video: params.video, time: params.time });
  }, [chapter, params.hash, params.video, params.time, params.navigationCount]);
  useEffect(() => {
    if (!chapter) {
      return undefined;
    }
    const { onProgress, onAnchor, anchor, percent, hasDeepLink: deepLink } = latestRef.current;
    const fallbackAnchor = readScrollProgress(chapter)?.lastAnchor ?? "";
    return trackReading(chapter, {
      initialAnchor: resolveTrackerAnchor(deepLink, anchor, fallbackAnchor),
      initialPercent: percent,
      maxAnchorLength: ITEM_ANCHOR_MAX,
      onActiveAnchor: (nextAnchor) => onAnchor(nextAnchor),
      onProgress: (progress) => onProgress(progress),
    });
  }, [chapter]);
  return useCallback((isDark: boolean) => {
    wasDarkAtLoad.current = isDark;
  }, []);
}

function initLoadedDocument(contentDocument: Document | null, options: ILoadDocumentOptions): void {
  if (!isChapterDocument(contentDocument)) {
    return;
  }
  if (options.video) {
    showVideo(contentDocument, { video: options.video, time: options.time });
  }
  const initialHash = resolveInitialAnchor({
    hash: options.hash,
    video: options.video,
    resumeAnchor: options.lastAnchor,
  });
  if (initialHash) {
    showSection(contentDocument, initialHash);
  }
  trackVideos(contentDocument, options.onVideoProgress);
  const isDark = isSystemDark(contentDocument);
  options.markDarkAtLoad(isDark);
  followTheme(contentDocument, isDark);
}

function toggleChapterPanel(
  current: EChapterPanel | null,
  target: EChapterPanel,
): EChapterPanel | null {
  if (current === target) {
    return null;
  }
  return target;
}

function usePanelState() {
  const [activePanel, setActivePanel] = useState<EChapterPanel | null>(null);
  return {
    activePanel,
    closePanel: useCallback(() => setActivePanel(null), []),
    openChat: useCallback(() => setActivePanel(EChapterPanel.CHAT), []),
    openNotes: useCallback(() => setActivePanel(EChapterPanel.NOTES), []),
    togglePanel: useCallback(
      (panel: EChapterPanel) => setActivePanel((current) => toggleChapterPanel(current, panel)),
      [],
    ),
  };
}

function toStageProps(
  outlineId: string,
  displayReadPercent: number,
  hasItem: boolean,
  reading: ReturnType<typeof useChapterReading>,
) {
  return {
    outlineId,
    readPercent: displayReadPercent,
    showProgressBar: hasItem && displayReadPercent > 0,
    headings: reading.headings,
    activeAnchor: reading.activeAnchor,
    isOutlineOpen: reading.isOutlineOpen,
    onSelectHeading: reading.handleSelectHeading,
    onCloseOutline: reading.closeOutline,
  };
}

export function useChapterView() {
  const outlineId = useId();
  const panel = usePanelState();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const { slug } = useParams({ from: "/items/$slug" });
  const target = useSearch({ from: "/items/$slug" });
  const hash = useLocation({ select: (location) => location.hash });
  const navigationCount = useNavigationCount();
  const query = useItem(slug);
  const frame = useChapterFrame(slug);
  const { mutate: saveProgress } = useSaveVideoProgress();
  const lastAnchor = query.data?.lastAnchor ?? "";
  const readPercent = query.data?.readPercent ?? 0;
  const reading = useChapterReading(slug, frame.chapter, lastAnchor);
  const syncParams = { slug, hash, navigationCount, lastAnchor, readPercent, ...target };
  const markDarkAtLoad = useChapterSync(frameRef, frame.chapter, {
    ...syncParams,
    onProgress: reading.handleReadProgress,
    onAnchor: reading.setActiveAnchor,
  });
  const displayReadPercent = toDisplayReadPercent(query.data?.isCompleted ?? false, readPercent);
  function handleFrameLoad(contentDocument: Document | null) {
    initLoadedDocument(contentDocument, {
      hash,
      lastAnchor,
      onVideoProgress: saveProgress,
      markDarkAtLoad,
      ...target,
    });
    frame.handleLoad(contentDocument);
  }
  function handleRetry() {
    if (!frame.hasFailed) {
      void query.refetch();
      return;
    }
    frame.retry();
  }
  const frameError = frame.hasFailed && new ApiError({ status: null, value: null });
  return {
    ...panel,
    outlineId,
    frameRef,
    slug,
    query,
    frame,
    reading,
    handleFrameLoad,
    stageProps: toStageProps(outlineId, displayReadPercent, query.data !== undefined, reading),
    bodyError: query.error ?? (frameError || null),
    handleRetry,
  };
}
