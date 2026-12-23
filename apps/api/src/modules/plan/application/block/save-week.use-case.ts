import { findWeekProblem, toWeek } from "#api/modules/plan/domain/block/block.helpers";
import type { IBlockCreate, IWeek } from "#api/modules/plan/domain/block/block.interfaces";
import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";

export function saveWeek({ blocks, lessons }: Pick<IPlan, "blocks" | "lessons">) {
  return async (weekStart: string, today: string, input: IBlockCreate[]): Promise<IWeek> => {
    const problem = findWeekProblem(weekStart, input);
    if (problem) {
      throw new PlanError(problem);
    }
    await Promise.all(input.map(({ slug }) => lessons.ensureExists(slug)));
    if (!(await blocks.replaceWeek(weekStart, input))) {
      throw new PlanError(EPlanErrors.WEEK_HAS_RESULTS);
    }
    return toWeek(weekStart, today, await blocks.findWeek(weekStart));
  };
}
