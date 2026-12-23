import { useCallback, useEffect, useRef, useState } from "react";

import {
  ANNOTATION_KIND,
  ANNOTATION_PAGE_SIZE_MAX,
} from "@/api/annotations/annotations.constants.ts";
import { useCreateAnnotation } from "@/api/annotations/annotations.mutations.ts";
import { useAnnotations } from "@/api/annotations/annotations.queries.ts";
import {
  applyHighlights,
  bindBookmarkShortcut,
  findActiveVideo,
  readSelectionPopover,
  scrollToHighlight,
  setActiveHighlight,
} from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.helpers.ts";
import type { ISelectionRect } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.interfaces.ts";
import {
  showSection,
  showVideo,
} from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";

function resolveSlugValue<TValue>(
  state: { slug: string; value: TValue },
  slug: string,
  fallback: TValue,
): TValue {
  if (state.slug === slug) {
    return state.value;
  }
  return fallback;
}

function isVideoElement(target: EventTarget | null): target is HTMLVideoElement {
  return (
    target !== null &&
    typeof target === "object" &&
    "nodeType" in target &&
    target.nodeType === Node.ELEMENT_NODE &&
    "tagName" in target &&
    target.tagName === "VIDEO"
  );
}

function useVideoInteractionRef(chapter: Document | null) {
  const lastVideoRef = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    lastVideoRef.current = null;
    if (!chapter) {
      return undefined;
    }
    function handleInteract(event: Event): void {
      if (isVideoElement(event.target)) {
        lastVideoRef.current = event.target;
      }
    }
    chapter.addEventListener("play", handleInteract, true);
    chapter.addEventListener("pause", handleInteract, true);
    chapter.addEventListener("click", handleInteract, true);
    return () => {
      chapter.removeEventListener("play", handleInteract, true);
      chapter.removeEventListener("pause", handleInteract, true);
      chapter.removeEventListener("click", handleInteract, true);
    };
  }, [chapter]);
  return lastVideoRef;
}

function useSelectionPopover(
  slug: string,
  chapter: Document | null,
  frameRef: React.RefObject<HTMLIFrameElement | null>,
) {
  const [selectionState, setSelectionState] = useState<{
    slug: string;
    value: ISelectionRect | null;
  }>({ slug: "", value: null });
  const clearSelection = useCallback(() => setSelectionState({ slug, value: null }), [slug]);
  useEffect(() => {
    if (!chapter) {
      return undefined;
    }
    function updateSelection(): void {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect) {
        setSelectionState({ slug, value: null });
        return;
      }
      setSelectionState({ slug, value: readSelectionPopover(chapter, rect) });
    }
    chapter.addEventListener("selectionchange", updateSelection);
    chapter.addEventListener("scroll", updateSelection, { passive: true });
    return () => {
      chapter.removeEventListener("selectionchange", updateSelection);
      chapter.removeEventListener("scroll", updateSelection);
      setSelectionState({ slug, value: null });
    };
  }, [slug, chapter, frameRef]);
  return { selection: resolveSlugValue(selectionState, slug, null), clearSelection };
}

function useBookmarkAction(params: {
  slug: string;
  chapter: Document | null;
  latestSlugRef: React.RefObject<string>;
  onCreated: (id: number) => void;
  create: ReturnType<typeof useCreateAnnotation>["mutate"];
}) {
  const { slug, chapter, latestSlugRef, onCreated, create } = params;
  const lastVideoRef = useVideoInteractionRef(chapter);
  const handleBookmarkVideo = useCallback(() => {
    const active = findActiveVideo(chapter, lastVideoRef.current);
    if (!active) {
      return;
    }
    const submittedSlug = slug;
    create(
      {
        slug: submittedSlug,
        kind: ANNOTATION_KIND.BOOKMARK,
        videoName: active.fileName,
        timestampSeconds: active.currentTime,
      },
      {
        onSuccess: (created) => {
          if (latestSlugRef.current === submittedSlug) {
            onCreated(created.id);
          }
        },
      },
    );
  }, [chapter, create, lastVideoRef, latestSlugRef, onCreated, slug]);
  const bookmarkRef = useRef(handleBookmarkVideo);
  useEffect(() => {
    bookmarkRef.current = handleBookmarkVideo;
  }, [handleBookmarkVideo]);
  useEffect(() => bindBookmarkShortcut(chapter, () => bookmarkRef.current()), [chapter]);
  return handleBookmarkVideo;
}

function usePendingNoteAction(params: {
  slug: string;
  chapter: Document | null;
  latestSlugRef: React.RefObject<string>;
  pendingNote: ISelectionRect | null;
  onActive: (id: number) => void;
  setPendingNote: (note: ISelectionRect | null) => void;
  create: ReturnType<typeof useCreateAnnotation>["mutate"];
}) {
  const { slug, chapter, latestSlugRef, pendingNote, onActive, setPendingNote, create } = params;
  return useCallback(
    (note: string) => {
      if (!pendingNote) {
        return;
      }
      const submittedSlug = slug;
      create(
        {
          slug: submittedSlug,
          kind: ANNOTATION_KIND.HIGHLIGHT,
          anchor: pendingNote.anchor,
          quote: pendingNote.quote,
          note,
        },
        {
          onSuccess: (created) => {
            if (latestSlugRef.current !== submittedSlug) {
              return;
            }
            onActive(created.id);
            setPendingNote(null);
            chapter?.getSelection()?.removeAllRanges();
          },
        },
      );
    },
    [chapter, create, latestSlugRef, onActive, pendingNote, setPendingNote, slug],
  );
}

function useSelectionActions(params: {
  slug: string;
  chapter: Document | null;
  latestSlugRef: React.RefObject<string>;
  selection: ISelectionRect | null;
  pendingNote: ISelectionRect | null;
  clearSelection: () => void;
  onActive: (id: number) => void;
  setPendingNote: (note: ISelectionRect | null) => void;
  onOpenNotes: () => void;
  onOpenChat: () => void;
  create: ReturnType<typeof useCreateAnnotation>["mutate"];
}) {
  const { slug, chapter, latestSlugRef, selection, clearSelection, onActive, setPendingNote } =
    params;
  const { onOpenNotes, onOpenChat, create } = params;
  const handleHighlight = useCallback(() => {
    if (!selection) {
      return;
    }
    const submittedSlug = slug;
    create(
      {
        slug: submittedSlug,
        kind: ANNOTATION_KIND.HIGHLIGHT,
        anchor: selection.anchor,
        quote: selection.quote,
      },
      {
        onSuccess: (created) => {
          if (latestSlugRef.current !== submittedSlug) {
            return;
          }
          onActive(created.id);
          chapter?.getSelection()?.removeAllRanges();
          clearSelection();
        },
      },
    );
  }, [chapter, clearSelection, create, latestSlugRef, onActive, selection, slug]);
  const handleNoteFromSelection = useCallback(() => {
    if (!selection) {
      return;
    }
    setPendingNote(selection);
    clearSelection();
    onOpenNotes();
  }, [clearSelection, onOpenNotes, selection, setPendingNote]);
  const handleSavePendingNote = usePendingNoteAction(params);
  const handleAskAi = useCallback(() => {
    clearSelection();
    onOpenChat();
  }, [clearSelection, onOpenChat]);
  return { handleHighlight, handleNoteFromSelection, handleSavePendingNote, handleAskAi };
}

function useAnnotationJumpHandlers(chapter: Document | null, setActive: (id: number) => void) {
  const handleJumpToHighlight = useCallback(
    (id: number, anchor: string) => {
      setActive(id);
      if (!scrollToHighlight(chapter, id) && anchor) {
        showSection(chapter, `#${anchor}`);
      }
    },
    [chapter, setActive],
  );
  const handleJumpToVideo = useCallback(
    (videoName: string, timestampSeconds: number) =>
      showVideo(chapter, { video: videoName, time: timestampSeconds }),
    [chapter],
  );
  return { handleJumpToHighlight, handleJumpToVideo };
}

function useAnnotationState(slug: string, onOpenNotes: () => void) {
  const [activeState, setActiveState] = useState<{ slug: string; value: number | null }>({
    slug: "",
    value: null,
  });
  const [pendingState, setPendingState] = useState<{ slug: string; value: ISelectionRect | null }>({
    slug: "",
    value: null,
  });
  const setActive = useCallback((id: number) => setActiveState({ slug, value: id }), [slug]);
  const setPendingNote = useCallback(
    (value: ISelectionRect | null) => setPendingState({ slug, value }),
    [slug],
  );
  const onOpen = useCallback(
    (id: number) => {
      setActive(id);
      onOpenNotes();
    },
    [onOpenNotes, setActive],
  );
  return {
    activeId: resolveSlugValue(activeState, slug, null),
    pendingNote: resolveSlugValue(pendingState, slug, null),
    setActive,
    setPendingNote,
    onOpen,
  };
}

function useHighlightSync(
  chapter: Document | null,
  annotations: Parameters<typeof applyHighlights>[1],
  activeId: number | null,
  onOpen: (id: number) => void,
) {
  const activeIdRef = useRef(activeId);
  useEffect(() => {
    activeIdRef.current = activeId;
    setActiveHighlight(chapter, activeId);
  }, [chapter, activeId]);
  useEffect(() => {
    const cleanup = applyHighlights(chapter, annotations, onOpen);
    setActiveHighlight(chapter, activeIdRef.current);
    return cleanup;
  }, [chapter, annotations, onOpen]);
}

function useLatestSlugRef(slug: string) {
  const latestSlugRef = useRef(slug);
  useEffect(() => {
    latestSlugRef.current = slug;
  }, [slug]);
  return latestSlugRef;
}

export function useChapterAnnotations(input: {
  slug: string;
  chapter: Document | null;
  frameRef: React.RefObject<HTMLIFrameElement | null>;
  onOpenNotes: () => void;
  onOpenChat: () => void;
}) {
  const { slug, chapter, frameRef, onOpenNotes, onOpenChat } = input;
  const latestSlugRef = useLatestSlugRef(slug);
  const state = useAnnotationState(slug, onOpenNotes);
  const { setPendingNote } = state;
  const { data } = useAnnotations({ itemSlug: slug, pageSize: ANNOTATION_PAGE_SIZE_MAX });
  const createMutation = useCreateAnnotation();
  const { selection, clearSelection } = useSelectionPopover(slug, chapter, frameRef);
  const handleBookmarkVideo = useBookmarkAction({
    slug,
    chapter,
    latestSlugRef,
    onCreated: state.onOpen,
    create: createMutation.mutate,
  });
  useHighlightSync(chapter, data?.annotations ?? [], state.activeId, state.onOpen);
  const actions = useSelectionActions({
    slug,
    chapter,
    latestSlugRef,
    selection,
    pendingNote: state.pendingNote,
    clearSelection,
    onActive: state.setActive,
    setPendingNote,
    onOpenNotes,
    onOpenChat,
    create: createMutation.mutate,
  });
  const jumps = useAnnotationJumpHandlers(chapter, state.setActive);
  const handleCancelPendingNote = useCallback(() => setPendingNote(null), [setPendingNote]);
  return {
    panelProps: {
      slug,
      chapter,
      activeId: state.activeId,
      pendingNote: state.pendingNote,
      canBookmarkVideo: Boolean(findActiveVideo(chapter)),
      isCreating: createMutation.isPending,
      onBookmarkVideo: handleBookmarkVideo,
      onSavePendingNote: actions.handleSavePendingNote,
      onCancelPendingNote: handleCancelPendingNote,
      onJumpToHighlight: jumps.handleJumpToHighlight,
      onJumpToVideo: jumps.handleJumpToVideo,
    },
    frameProps: {
      selection,
      isSaving: createMutation.isPending,
      onHighlight: actions.handleHighlight,
      onNote: actions.handleNoteFromSelection,
      onAskAi: actions.handleAskAi,
    },
  };
}
