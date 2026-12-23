import { formatMinutes } from "@/api/weeks/weeks.helpers.ts";
import type { TWeek } from "@/api/weeks/weeks.types.ts";

export function toWeekNote({ blocks, doneCount, doneMinutes, plannedMinutes }: TWeek): string {
  return `${doneCount} of ${blocks.length} done, ${formatMinutes(doneMinutes)} of ${formatMinutes(plannedMinutes)}`;
}
