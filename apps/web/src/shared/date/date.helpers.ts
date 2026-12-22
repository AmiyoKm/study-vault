import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime.js";

dayjs.extend(relativeTime);

export function formatAge(unixSeconds: number): string {
  return dayjs.unix(unixSeconds).fromNow();
}
