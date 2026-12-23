import { Elysia } from "elysia";

import { changeJob } from "#api/modules/plan/application/job/change-job.use-case";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import {
  jobBody,
  jobListQuery,
  jobPageResponse,
  jobsBody,
} from "#api/modules/plan/http/job/job.model";
import { planIdParams } from "#api/modules/plan/http/plan/plan.model";
import { readTime, toStudyDate } from "#api/shared/date/date.helpers";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createJobController(plan: Pick<IPlan, "jobs">) {
  const change = changeJob(plan);

  return new Elysia({ name: "plan.job" })
    .get(ROUTES.JOBS, ({ query }) => plan.jobs.findPage(query), {
      query: jobListQuery,
      response: { 200: jobPageResponse, 422: errorBody, 500: errorBody },
    })
    .put(
      ROUTES.JOBS,
      async ({ body }) => {
        await plan.jobs.saveAll(body.jobs);
        return noContent();
      },
      { body: jobsBody, response: { 422: errorBody, 500: errorBody } },
    )
    .patch(
      ROUTES.JOB,
      async ({ params, body }) => {
        await change(params.id, toStudyDate(readTime()), body.status);
        return noContent();
      },
      {
        params: planIdParams,
        body: jobBody,
        response: { 404: errorBody, 422: errorBody, 500: errorBody },
      },
    );
}
