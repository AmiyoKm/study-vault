import { Elysia } from "elysia";

import { sendAlert } from "#api/modules/plan/application/alert/send-alert.use-case";
import { changeBlock } from "#api/modules/plan/application/block/change-block.use-case";
import { getCurrentWeek } from "#api/modules/plan/application/block/get-current-week.use-case";
import { saveWeek } from "#api/modules/plan/application/block/save-week.use-case";
import { toWeekAlert } from "#api/modules/plan/domain/alert/alert.helpers";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import {
  blockBody,
  weekBody,
  weekParams,
  weekResponse,
  weekSaveResponse,
} from "#api/modules/plan/http/block/block.model";
import { planIdParams } from "#api/modules/plan/http/plan/plan.model";
import { readTime, toStudyDate } from "#api/shared/date/date.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createBlockController(plan: Pick<IPlan, "blocks" | "lessons" | "channels">) {
  const save = saveWeek(plan);
  const change = changeBlock(plan);

  return new Elysia({ name: "plan.block" })
    .get(ROUTES.WEEK_CURRENT, () => getCurrentWeek(plan, toStudyDate(readTime())), {
      response: { 200: weekResponse, 500: errorBody },
    })
    .put(
      ROUTES.WEEK,
      async ({ params, body }) => {
        const week = await save(params.weekStart, toStudyDate(readTime()), body.blocks);
        return { week, isNotified: await sendAlert(plan, toWeekAlert(week)) };
      },
      {
        params: weekParams,
        body: weekBody,
        response: {
          200: weekSaveResponse,
          404: errorBody,
          409: errorBody,
          422: errorBody,
          500: errorBody,
        },
      },
    )
    .patch(ROUTES.BLOCK, ({ params, body }) => change(params.id, toStudyDate(readTime()), body), {
      params: planIdParams,
      body: blockBody,
      response: {
        200: weekResponse,
        404: errorBody,
        409: errorBody,
        422: errorBody,
        500: errorBody,
      },
    });
}
