import { t } from "elysia";

import {
  PLAN_PAGE_MAX,
  PLAN_PAGE_SIZE_DEFAULT,
  PLAN_PAGE_SIZE_MAX,
} from "#api/modules/plan/domain/plan/plan.constants";

export const planIdParams = t.Object({
  id: t.Numeric({ minimum: 1, maximum: Number.MAX_SAFE_INTEGER, multipleOf: 1 }),
});

export const planPageQuery = t.Object({
  page: t.Integer({ minimum: 1, maximum: PLAN_PAGE_MAX, default: 1 }),
  pageSize: t.Integer({ minimum: 1, maximum: PLAN_PAGE_SIZE_MAX, default: PLAN_PAGE_SIZE_DEFAULT }),
});
