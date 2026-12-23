import { EPlanErrors } from "#api/modules/plan/domain/plan/plan.enums";
import { EHttpStatus } from "#api/shared/http/http.enums";

export const PLAN_ERROR_STATUS = {
  [EPlanErrors.BLOCK_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [EPlanErrors.BLOCK_CLOSED]: EHttpStatus.CONFLICT,
  [EPlanErrors.WEEK_HAS_RESULTS]: EHttpStatus.CONFLICT,
  [EPlanErrors.INVALID_WEEK]: EHttpStatus.UNPROCESSABLE,
  [EPlanErrors.INVALID_DAY]: EHttpStatus.UNPROCESSABLE,
  [EPlanErrors.DUPLICATE_DAY]: EHttpStatus.UNPROCESSABLE,
  [EPlanErrors.WEEK_TOO_LONG]: EHttpStatus.UNPROCESSABLE,
  [EPlanErrors.JOB_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [EPlanErrors.TASK_NOT_FOUND]: EHttpStatus.NOT_FOUND,
  [EPlanErrors.TASK_NOT_OPEN]: EHttpStatus.CONFLICT,
} as const;
