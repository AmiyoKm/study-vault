import { EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import { listLaterDays, toWeek } from "#api/modules/plan/domain/block/block.helpers";
import type { IWeek } from "#api/modules/plan/domain/block/block.interfaces";
import type { TBlockChange } from "#api/modules/plan/domain/block/block.types";
import { toWeekStart } from "#api/modules/plan/domain/day/day.helpers";
import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";

export function changeBlock({ blocks }: Pick<IPlan, "blocks">) {
  return async (id: number, today: string, change: TBlockChange): Promise<IWeek> => {
    const block = await blocks.findById(id);
    if (!block) {
      throw new PlanError(EPlanErrors.BLOCK_NOT_FOUND);
    }
    const weekStart = toWeekStart(block.day);
    if (
      change.status === EBlockStatus.LATER &&
      !listLaterDays(weekStart, today).includes(change.day)
    ) {
      throw new PlanError(EPlanErrors.INVALID_DAY);
    }
    if (!(await blocks.change(id, change))) {
      throw new PlanError(EPlanErrors.BLOCK_CLOSED);
    }
    return toWeek(weekStart, today, await blocks.findWeek(weekStart));
  };
}
