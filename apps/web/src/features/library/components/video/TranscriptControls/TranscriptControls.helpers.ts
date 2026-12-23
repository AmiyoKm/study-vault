import {
  DEFAULT_PLAYBACK_RATE,
  EDITABLE_SHORTCUT_TAGS,
  PLAYBACK_RATE_KEY,
  PLAYBACK_RATES,
  SEEK_STEP_SECONDS,
} from "@/features/library/components/video/TranscriptControls/TranscriptControls.constants.ts";
import type {
  ILoopRange,
  IVideoShortcutHandlers,
} from "@/features/library/components/video/TranscriptControls/TranscriptControls.interfaces.ts";

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (target === null || typeof target !== "object") {
    return false;
  }
  if ("isContentEditable" in target && target.isContentEditable === true) {
    return true;
  }
  return (
    "tagName" in target &&
    typeof target.tagName === "string" &&
    EDITABLE_SHORTCUT_TAGS.has(target.tagName.toUpperCase())
  );
}

function isAllowedRate(value: number): boolean {
  return PLAYBACK_RATES.includes(value);
}

function dispatchVideoShortcut(event: KeyboardEvent, handlers: IVideoShortcutHandlers): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return false;
  }
  if (isEditableEventTarget(event.target) || typeof event.key !== "string") {
    return false;
  }
  const key = event.key.toLowerCase();
  if (key === "j") {
    handlers.onSeekDelta(-SEEK_STEP_SECONDS);
    return true;
  }
  if (key === "l") {
    handlers.onSeekDelta(SEEK_STEP_SECONDS);
    return true;
  }
  if (key === "k") {
    handlers.onTogglePlay();
    return true;
  }
  if (key === "[") {
    handlers.onStepRate(-1);
    return true;
  }
  if (key === "]") {
    handlers.onStepRate(1);
    return true;
  }
  return false;
}

export function readPlaybackRate(): number {
  try {
    const raw = globalThis.localStorage?.getItem(PLAYBACK_RATE_KEY);
    const parsed = Number(raw);
    if (isAllowedRate(parsed)) {
      return parsed;
    }
  } catch {
    return DEFAULT_PLAYBACK_RATE;
  }
  return DEFAULT_PLAYBACK_RATE;
}

export function savePlaybackRate(rate: number): number {
  let valid: number = DEFAULT_PLAYBACK_RATE;
  if (isAllowedRate(rate)) {
    valid = rate;
  }
  try {
    globalThis.localStorage?.setItem(PLAYBACK_RATE_KEY, String(valid));
  } catch {
    return valid;
  }
  return valid;
}

export function stepPlaybackRate(current: number, delta: number): number {
  const index = PLAYBACK_RATES.indexOf(current);
  let baseIndex = index;
  if (index === -1) {
    baseIndex = PLAYBACK_RATES.indexOf(DEFAULT_PLAYBACK_RATE);
  }
  const nextIndex = Math.max(0, Math.min(PLAYBACK_RATES.length - 1, baseIndex + delta));
  return PLAYBACK_RATES[nextIndex] ?? DEFAULT_PLAYBACK_RATE;
}

export function findActiveCueIndex(
  cues: Array<{ startSeconds: number }>,
  currentTime: number,
): number {
  if (cues.length === 0 || currentTime < (cues[0]?.startSeconds ?? 0)) {
    return -1;
  }
  let low = 0;
  let high = cues.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if ((cues[mid]?.startSeconds ?? Number.POSITIVE_INFINITY) <= currentTime) {
      low = mid;
    }
    if ((cues[mid]?.startSeconds ?? Number.POSITIVE_INFINITY) > currentTime) {
      high = mid - 1;
    }
  }
  return low;
}

export function nextLoopRange(range: ILoopRange, currentTime: number): ILoopRange {
  const seconds = Math.max(0, Math.floor(currentTime));
  if (range.start === null) {
    return { start: seconds, end: null };
  }
  if (range.end === null && seconds > range.start) {
    return { start: range.start, end: seconds };
  }
  return { start: null, end: null };
}

export function shouldSeekLoop(range: ILoopRange, currentTime: number): boolean {
  return range.start !== null && range.end !== null && currentTime >= range.end;
}

export function bindVideoShortcuts(
  chapter: Document | null,
  handlers: IVideoShortcutHandlers,
): () => void {
  function handleKeyDown(event: KeyboardEvent): void {
    if (dispatchVideoShortcut(event, handlers)) {
      event.preventDefault();
    }
  }
  globalThis.addEventListener("keydown", handleKeyDown);
  chapter?.defaultView?.addEventListener("keydown", handleKeyDown);
  return () => {
    globalThis.removeEventListener("keydown", handleKeyDown);
    chapter?.defaultView?.removeEventListener("keydown", handleKeyDown);
  };
}
