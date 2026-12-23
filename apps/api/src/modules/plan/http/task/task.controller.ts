import { Elysia } from "elysia";

import { addTasks } from "#api/modules/plan/application/task/add-tasks.use-case";
import { answerTask } from "#api/modules/plan/application/task/answer-task.use-case";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { planIdParams } from "#api/modules/plan/http/plan/plan.model";
import {
  taskBody,
  taskListQuery,
  taskPageResponse,
  tasksBody,
} from "#api/modules/plan/http/task/task.model";
import { readTime, toStudyDate } from "#api/shared/date/date.helpers";
import { noContent } from "#api/shared/http/http.helpers";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createTaskController(plan: Pick<IPlan, "jobs" | "tasks">) {
  const add = addTasks(plan);
  const answer = answerTask(plan);

  return new Elysia({ name: "plan.task" })
    .get(ROUTES.TASKS, ({ query }) => plan.tasks.findPage(query), {
      query: taskListQuery,
      response: { 200: taskPageResponse, 422: errorBody, 500: errorBody },
    })
    .post(
      ROUTES.TASKS,
      async ({ body }) => {
        await add(toStudyDate(readTime()), body.tasks);
        return noContent();
      },
      { body: tasksBody, response: { 404: errorBody, 422: errorBody, 500: errorBody } },
    )
    .patch(
      ROUTES.TASK,
      async ({ params, body }) => {
        await answer(params.id, toStudyDate(readTime()), body.status);
        return noContent();
      },
      {
        params: planIdParams,
        body: taskBody,
        response: { 404: errorBody, 409: errorBody, 422: errorBody, 500: errorBody },
      },
    );
}
