import { toPlainText } from "#api/modules/library/domain/chapter/chapter.helpers";
import {
  SECONDS_PER_HOUR,
  SECONDS_PER_MINUTE,
  SENTENCE_END_PATTERN,
  SUBTITLE_BLOCK_PATTERN,
  SUBTITLE_GROUP_MAX_SECONDS,
  SUBTITLE_GROUP_MIN_SECONDS,
  SUBTITLE_TAG_PATTERN,
  SUBTITLE_TIME_PATTERN,
} from "#api/modules/library/domain/subtitle/subtitle.constants";
import type { ISubtitle } from "#api/modules/library/domain/subtitle/subtitle.interfaces";

function toSeconds(hours = "0", minutes = "0", seconds = "0"): number {
  return Number(hours) * SECONDS_PER_HOUR + Number(minutes) * SECONDS_PER_MINUTE + Number(seconds);
}

function parseBlock(block: string): ISubtitle[] {
  const time = SUBTITLE_TIME_PATTERN.exec(block);
  if (!time) {
    return [];
  }
  const [, startHours, startMinutes, startSeconds, endHours, endMinutes, endSeconds] = time;
  const [, ...lines] = block.slice(time.index).split("\n");
  const text = toPlainText(lines.join(" ").replace(SUBTITLE_TAG_PATTERN, ""));
  if (!text) {
    return [];
  }
  return [
    {
      startSeconds: toSeconds(startHours, startMinutes, startSeconds),
      endSeconds: toSeconds(endHours, endMinutes, endSeconds),
      text,
    },
  ];
}

function isComplete({ startSeconds, endSeconds, text }: ISubtitle): boolean {
  const duration = endSeconds - startSeconds;
  return (
    duration >= SUBTITLE_GROUP_MAX_SECONDS ||
    (duration >= SUBTITLE_GROUP_MIN_SECONDS && SENTENCE_END_PATTERN.test(text))
  );
}

function appendSubtitle(groups: ISubtitle[], subtitle: ISubtitle): ISubtitle[] {
  const current = groups.at(-1);
  if (!current || isComplete(current)) {
    groups.push({ ...subtitle });
    return groups;
  }
  current.endSeconds = subtitle.endSeconds;
  current.text = `${current.text} ${subtitle.text}`;
  return groups;
}

export function parseSubtitleGroups(source: string): ISubtitle[] {
  return source
    .replaceAll("\r\n", "\n")
    .split(SUBTITLE_BLOCK_PATTERN)
    .flatMap(parseBlock)
    .reduce(appendSubtitle, []);
}
