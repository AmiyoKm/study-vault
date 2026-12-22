import { WATCHED_SHARE } from "#api/modules/library/domain/video/video.constants";
import type { IVideoProgress } from "#api/modules/library/domain/video/video.interfaces";

export function isNearEnd({ resumeSeconds, durationSeconds }: IVideoProgress): boolean {
  return resumeSeconds >= durationSeconds * WATCHED_SHARE;
}
