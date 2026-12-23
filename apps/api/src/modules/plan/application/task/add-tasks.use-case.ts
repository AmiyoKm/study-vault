import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import type { TTaskCreate } from "#api/modules/plan/domain/task/task.types";

export function addTasks({ jobs, tasks }: Pick<IPlan, "jobs" | "tasks">) {
  return async (today: string, input: TTaskCreate[]): Promise<void> => {
    const urls = new Set(input.flatMap(({ jobUrl = [] }) => jobUrl));
    if (!(await jobs.hasAll([...urls]))) {
      throw new PlanError(EPlanErrors.JOB_NOT_FOUND);
    }
    await tasks.addAll(input, today);
  };
}
