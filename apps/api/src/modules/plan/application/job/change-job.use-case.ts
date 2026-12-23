import { addWorkDays } from "#api/modules/plan/domain/day/day.helpers";
import type { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { FIRST_FOLLOW_UP_WORK_DAYS } from "#api/modules/plan/domain/task/task.constants";

export function changeJob({ jobs }: Pick<IPlan, "jobs">) {
  return async (id: number, today: string, status: EJobStatus): Promise<void> => {
    const followUpDay = addWorkDays(today, FIRST_FOLLOW_UP_WORK_DAYS);
    if (!(await jobs.change(id, { status, today, followUpDay }))) {
      throw new PlanError(EPlanErrors.JOB_NOT_FOUND);
    }
  };
}
