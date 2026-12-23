import { addWorkDays } from "#api/modules/plan/domain/day/day.helpers";
import { FOLLOW_UP_WORK_DAYS } from "#api/modules/plan/domain/task/task.constants";
import { ETaskKind } from "#api/modules/plan/domain/task/task.enums";
import type { ITask } from "#api/modules/plan/domain/task/task.interfaces";

function joinParts(...parts: (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(", ");
}

export function toTaskTitle({ kind, personName, job }: ITask): string {
  if (kind === ETaskKind.APPLY) {
    return `Apply to ${job?.company}`;
  }
  if (kind === ETaskKind.MESSAGE) {
    return `Message ${personName}`;
  }
  return `Follow up with ${personName ?? job?.company}`;
}

export function toTaskDetail({ personName, personRole, job }: ITask): string {
  if (personName) {
    return joinParts(personRole, job?.company);
  }
  return joinParts(job?.role, job?.place, job?.salary);
}

export function toFollowUpDay(today: string, step: number): string | null {
  const workDays = FOLLOW_UP_WORK_DAYS[step];
  if (workDays === undefined) {
    return null;
  }
  return addWorkDays(today, workDays);
}
