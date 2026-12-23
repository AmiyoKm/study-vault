import { toWeek } from "#api/modules/plan/domain/block/block.helpers";
import type { IWeek } from "#api/modules/plan/domain/block/block.interfaces";
import { toWeekStart } from "#api/modules/plan/domain/day/day.helpers";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { addDays } from "#api/shared/date/date.helpers";

export async function getCurrentWeek(
  { blocks }: Pick<IPlan, "blocks">,
  today: string,
): Promise<IWeek> {
  const tomorrowWeek = toWeekStart(addDays(today, 1));
  const nextBlocks = await blocks.findWeek(tomorrowWeek);
  const weekStart = toWeekStart(today);
  if (nextBlocks.length > 0 || tomorrowWeek === weekStart) {
    return toWeek(tomorrowWeek, today, nextBlocks);
  }
  return toWeek(weekStart, today, await blocks.findWeek(weekStart));
}
