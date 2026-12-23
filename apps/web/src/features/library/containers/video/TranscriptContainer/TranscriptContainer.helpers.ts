import { useCallback, useEffect, useRef, useState } from "react";

import { ANNOTATION_KIND } from "@/api/annotations/annotations.constants.ts";
import { useCreateAnnotation } from "@/api/annotations/annotations.mutations.ts";
import type { TVideoSubtitleCue } from "@/api/videos/videos.types.ts";
import { VIDEO_URL_SUFFIX_PATTERN } from "@/features/library/components/annotation/HighlightMarks/HighlightMarks.constants.ts";
import { showVideo } from "@/features/library/components/chapter/ChapterFrame/ChapterFrame.helpers.ts";
import {
  bindVideoShortcuts,
  nextLoopRange,
  readPlaybackRate,
  savePlaybackRate,
  shouldSeekLoop,
  stepPlaybackRate,
} from "@/features/library/components/video/TranscriptControls/TranscriptControls.helpers.ts";
import type { ILoopRange } from "@/features/library/components/video/TranscriptControls/TranscriptControls.interfaces.ts";
import { decodeText } from "@/shared/url-params/url-params.helpers.ts";

function readVideoName(video: HTMLVideoElement): string {
  const source = video.currentSrc || video.src;
  if (!source) {
    return "";
  }
  const raw = source.slice(source.lastIndexOf("/") + 1).split(VIDEO_URL_SUFFIX_PATTERN)[0] ?? "";
  return decodeText(raw);
}

function applyRateToChapter(chapter: Document | null, rate: number): void {
  if (!chapter) {
    return;
  }
  for (const video of chapter.querySelectorAll("video")) {
    if (video.playbackRate !== rate) {
      video.playbackRate = rate;
    }
  }
}

function seekVideoBy(video: HTMLVideoElement, delta: number): void {
  let maxTime = Number.POSITIVE_INFINITY;
  if (Number.isFinite(video.duration)) {
    maxTime = video.duration;
  }
  video.currentTime = Math.max(0, Math.min(maxTime, video.currentTime + delta));
}

async function playVideoSafely(video: HTMLVideoElement): Promise<boolean> {
  try {
    await video.play();
    return true;
  } catch {
    return false;
  }
}

function resolveFileState<TValue>(
  state: { fileName: string; value: TValue },
  fileName: string,
  fallback: TValue,
): TValue {
  if (state.fileName === fileName) {
    return state.value;
  }
  return fallback;
}

function findChapterVideo(chapter: Document | null, fileName: string): HTMLVideoElement | null {
  if (!chapter) {
    return null;
  }
  const list = Array.from(chapter.querySelectorAll("video"));
  if (fileName) {
    const match = list.find((video) => readVideoName(video) === fileName);
    if (match) {
      return match;
    }
  }
  return list[0] ?? null;
}

export function useChapterVideoPlayback(chapter: Document | null) {
  const [playbackRate, setPlaybackRate] = useState<number>(() => readPlaybackRate());
  const rateRef = useRef(playbackRate);

  const handleRateChange = useCallback(
    (nextRate: number) => {
      const saved = savePlaybackRate(nextRate);
      setPlaybackRate(saved);
      applyRateToChapter(chapter, saved);
    },
    [chapter],
  );

  useEffect(() => {
    rateRef.current = playbackRate;
    applyRateToChapter(chapter, playbackRate);
  }, [chapter, playbackRate]);

  useEffect(() => {
    if (!chapter) {
      return undefined;
    }
    return bindVideoShortcuts(chapter, {
      onSeekDelta: (delta) => {
        const video = findChapterVideo(chapter, "");
        if (video) {
          seekVideoBy(video, delta);
        }
      },
      onTogglePlay: () => {
        const video = findChapterVideo(chapter, "");
        if (!video) {
          return;
        }
        if (!video.paused) {
          video.pause();
          return;
        }
        void playVideoSafely(video);
      },
      onStepRate: (delta) => handleRateChange(stepPlaybackRate(rateRef.current, delta)),
    });
  }, [chapter, handleRateChange]);

  return { playbackRate, handleRateChange };
}

export function useVideoSync(chapter: Document | null, fileName: string, playbackRate: number) {
  const [timeState, setTimeState] = useState({ fileName: "", value: 0 });
  const [loopState, setLoopState] = useState<{ fileName: string; value: ILoopRange }>({
    fileName: "",
    value: { start: null, end: null },
  });
  const currentTime = resolveFileState(timeState, fileName, 0);
  const loopRange = resolveFileState(loopState, fileName, { start: null, end: null });
  const loopRef = useRef(loopRange);

  useEffect(() => {
    loopRef.current = loopRange;
  }, [loopRange]);

  useEffect(() => {
    const video = findChapterVideo(chapter, fileName);
    if (!video) {
      return undefined;
    }
    video.playbackRate = playbackRate;
    function handleTimeUpdate(): void {
      if (!video) {
        return;
      }
      const nextTime = video.currentTime;
      setTimeState({ fileName, value: nextTime });
      if (shouldSeekLoop(loopRef.current, nextTime) && loopRef.current.start !== null) {
        video.currentTime = loopRef.current.start;
      }
    }
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("seeked", handleTimeUpdate);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("seeked", handleTimeUpdate);
    };
  }, [chapter, fileName, playbackRate]);

  const toggleLoop = useCallback(() => {
    const video = findChapterVideo(chapter, fileName);
    const now = video?.currentTime ?? currentTime;
    setLoopState((prev) => ({
      fileName,
      value: nextLoopRange(resolveFileState(prev, fileName, { start: null, end: null }), now),
    }));
  }, [chapter, currentTime, fileName]);

  const clearLoop = useCallback(
    () => setLoopState({ fileName, value: { start: null, end: null } }),
    [fileName],
  );

  return { currentTime, loopRange, toggleLoop, clearLoop };
}

export function useTranscriptActions(params: {
  slug: string;
  chapter: Document | null;
  activeFileName: string;
  currentTime: number;
  onOpenNotes: () => void;
}) {
  const { slug, chapter, activeFileName, currentTime, onOpenNotes } = params;
  const createAnnotation = useCreateAnnotation();
  const { mutate } = createAnnotation;

  const handleSeek = useCallback(
    (startSeconds: number) => {
      if (activeFileName) {
        showVideo(chapter, { video: activeFileName, time: startSeconds });
      }
    },
    [activeFileName, chapter],
  );

  const handleBookmarkNow = useCallback(() => {
    if (!activeFileName) {
      return;
    }
    const video = findChapterVideo(chapter, activeFileName);
    const seconds = Math.max(0, Math.floor(video?.currentTime ?? currentTime));
    mutate(
      {
        slug,
        kind: ANNOTATION_KIND.BOOKMARK,
        videoName: activeFileName,
        timestampSeconds: seconds,
      },
      { onSuccess: onOpenNotes },
    );
  }, [activeFileName, chapter, currentTime, mutate, onOpenNotes, slug]);

  const handleBookmarkCue = useCallback(
    (cue: TVideoSubtitleCue) => {
      if (!activeFileName) {
        return;
      }
      mutate(
        {
          slug,
          kind: ANNOTATION_KIND.BOOKMARK,
          videoName: activeFileName,
          timestampSeconds: Math.max(0, Math.floor(cue.startSeconds)),
          quote: cue.text,
        },
        { onSuccess: onOpenNotes },
      );
    },
    [activeFileName, mutate, onOpenNotes, slug],
  );

  return {
    isBookmarking: createAnnotation.isPending,
    handleSeek,
    handleBookmarkNow,
    handleBookmarkCue,
  };
}
