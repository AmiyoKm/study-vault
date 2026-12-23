import { EJobStatus } from "@study-vault/api/plan/job-enums";
import { PLAN_PAGE_SIZE_DEFAULT } from "@study-vault/api/plan/plan-constants";

export const JOB_PAGE_SIZE = PLAN_PAGE_SIZE_DEFAULT;

export const JOB_STATUS = {
  FOUND: EJobStatus.FOUND,
  APPLIED: EJobStatus.APPLIED,
  REPLIED: EJobStatus.REPLIED,
  INTERVIEW: EJobStatus.INTERVIEW,
  CLOSED: EJobStatus.CLOSED,
} as const;
