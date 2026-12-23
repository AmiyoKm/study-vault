import { PLAN_PAGE_SIZE_DEFAULT } from "@study-vault/api/plan/plan-constants";
import { ETaskAnswer, ETaskStatus } from "@study-vault/api/plan/task-enums";

export const TASK_PAGE_SIZE = PLAN_PAGE_SIZE_DEFAULT;

export const SENT_TASK_STATUS = ETaskStatus.SENT;

export const TASK_ANSWER = {
  DONE: ETaskAnswer.DONE,
  LATER: ETaskAnswer.LATER,
  SKIPPED: ETaskAnswer.SKIPPED,
} as const;
