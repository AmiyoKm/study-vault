import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { ETaskAnswer } from "#api/modules/plan/domain/task/task.enums";
import { toFollowUpDay } from "#api/modules/plan/domain/task/task.helpers";
import { addDays } from "#api/shared/date/date.helpers";

export function answerTask({ tasks }: Pick<IPlan, "tasks">) {
  return async (id: number, today: string, answer: ETaskAnswer): Promise<void> => {
    const step = await tasks.findStep(id);
    if (step === null) {
      throw new PlanError(EPlanErrors.TASK_NOT_FOUND);
    }
    const save = {
      [ETaskAnswer.DONE]: () => tasks.finish(id, today, toFollowUpDay(today, step)),
      [ETaskAnswer.LATER]: () => tasks.postpone(id, addDays(today, 1)),
      [ETaskAnswer.SKIPPED]: () => tasks.skip(id),
    }[answer];
    if (!(await save())) {
      throw new PlanError(EPlanErrors.TASK_NOT_OPEN);
    }
  };
}
