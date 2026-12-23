import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";

const SECOND_FOLLOW_UP_WORK_DAYS = 4;

export const PERSON_TEXT_MAX = 200;
export const TASK_REASON_MAX = 500;
export const TASK_DRAFT_MAX = 2000;
export const TASK_BATCH_MAX = 50;
export const FIRST_FOLLOW_UP_WORK_DAYS = 3;
export const FOLLOW_UP_WORK_DAYS = [FIRST_FOLLOW_UP_WORK_DAYS, SECOND_FOLLOW_UP_WORK_DAYS];
export const FOLLOWED_JOB_STATUSES = [EJobStatus.FOUND, EJobStatus.APPLIED];
export const OPEN_TASK_STATUSES = [ETaskStatus.QUEUED, ETaskStatus.SENT];

export const TASK_RESULTS: Record<EJobStatus, Partial<Record<ETaskKind, ETaskStatus>>> = {
  [EJobStatus.FOUND]: { [ETaskKind.FOLLOW_UP]: ETaskStatus.SKIPPED },
  [EJobStatus.APPLIED]: { [ETaskKind.APPLY]: ETaskStatus.DONE },
  [EJobStatus.REPLIED]: {
    [ETaskKind.APPLY]: ETaskStatus.DONE,
    [ETaskKind.FOLLOW_UP]: ETaskStatus.SKIPPED,
  },
  [EJobStatus.INTERVIEW]: {
    [ETaskKind.APPLY]: ETaskStatus.DONE,
    [ETaskKind.FOLLOW_UP]: ETaskStatus.SKIPPED,
  },
  [EJobStatus.CLOSED]: {
    [ETaskKind.APPLY]: ETaskStatus.SKIPPED,
    [ETaskKind.MESSAGE]: ETaskStatus.SKIPPED,
    [ETaskKind.FOLLOW_UP]: ETaskStatus.SKIPPED,
  },
};
