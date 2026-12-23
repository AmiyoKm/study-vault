import { FRIDAY, MONDAY, WEEK_DAYS } from "#api/modules/plan/domain/day/day.constants";
import { addDays, toWeekday } from "#api/shared/date/date.helpers";

function isWorkDay(day: string): boolean {
  const weekday = toWeekday(day);
  return weekday >= MONDAY && weekday <= FRIDAY;
}

export function toWeekStart(day: string): string {
  return addDays(day, -((toWeekday(day) + WEEK_DAYS - MONDAY) % WEEK_DAYS));
}

export function addWorkDays(day: string, count: number): string {
  let result = day;
  let left = count;
  while (left > 0) {
    result = addDays(result, 1);
    if (isWorkDay(result)) {
      left -= 1;
    }
  }
  return result;
}
