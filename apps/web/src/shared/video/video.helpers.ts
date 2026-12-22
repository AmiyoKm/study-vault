import { readInteger, readText } from "@/shared/url-params/url-params.helpers.ts";
import {
  CLOCK_DIGITS,
  FILE_NAME_MAX_LENGTH,
  SECONDS_PER_MINUTE,
} from "@/shared/video/video.constants.ts";
import type { IVideoTarget } from "@/shared/video/video.interfaces.ts";

export function toVideoTarget(search: Record<string, unknown>): IVideoTarget {
  return {
    video: readText(search["video"], FILE_NAME_MAX_LENGTH),
    time: readInteger(search["time"], { min: 0, max: Number.MAX_SAFE_INTEGER }),
  };
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.floor(totalSeconds);
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const rest = String(seconds % SECONDS_PER_MINUTE).padStart(CLOCK_DIGITS, "0");
  return `${minutes}:${rest}`;
}
