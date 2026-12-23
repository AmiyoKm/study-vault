import {
  DAY_MS,
  DHAKA_UTC_OFFSET_HOURS,
  HOUR_MINUTES,
  HOUR_MS,
  ISO_DATE_LENGTH,
  STUDY_DAY_START_HOUR,
} from "#api/shared/date/date.constants";

export function readIsoTime(): string {
  return new Date().toISOString();
}

export function readTime(): number {
  return Date.now();
}

export function toWeekday(day: string): number {
  return new Date(day).getUTCDay();
}

export function addDays(day: string, count: number): string {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, ISO_DATE_LENGTH);
}

export function toStudyDay(now: number): number {
  return Math.floor((now + (DHAKA_UTC_OFFSET_HOURS - STUDY_DAY_START_HOUR) * HOUR_MS) / DAY_MS);
}

export function toStudyDate(now: number): string {
  return new Date(toStudyDay(now) * DAY_MS).toISOString().slice(0, ISO_DATE_LENGTH);
}

export function toDhakaTime(day: string, hour: number): number {
  return Date.parse(day) + (hour - DHAKA_UTC_OFFSET_HOURS) * HOUR_MS;
}

export function formatDay(day: string): string {
  return new Date(day).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatMinutes(minutes: number): string {
  if (minutes === 0) {
    return "0 min";
  }
  const hours = Math.floor(minutes / HOUR_MINUTES);
  const rest = minutes % HOUR_MINUTES;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}
