export const SUBTITLE_EXTENSION = ".vtt";
export const SUBTITLE_SIZE_MAX = 1_000_000;
export const SUBTITLE_BLOCK_PATTERN = /\n{2,}/u;
export const SUBTITLE_TAG_PATTERN = /<[^>]+>/gu;
export const SUBTITLE_TIME_PATTERN =
  /(?:(?<startHours>\d{2,}):)?(?<startMinutes>\d{2}):(?<startSeconds>\d{2}\.\d{3})[ \t]+-->[ \t]+(?:(?<endHours>\d{2,}):)?(?<endMinutes>\d{2}):(?<endSeconds>\d{2}\.\d{3})/u;
export const SENTENCE_END_PATTERN = /[.?!]["')]?$/u;

export const SECONDS_PER_MINUTE = 60;
export const SECONDS_PER_HOUR = 3600;
export const SUBTITLE_GROUP_MIN_SECONDS = 10;
export const SUBTITLE_GROUP_MAX_SECONDS = 30;
