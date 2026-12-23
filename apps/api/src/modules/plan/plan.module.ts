import { Elysia } from "elysia";

import { sendEveningTasks } from "#api/modules/plan/application/evening/send-evening-tasks.use-case";
import { PlanError } from "#api/modules/plan/domain/plan/plan.errors";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import { createBlockController } from "#api/modules/plan/http/block/block.controller";
import { createJobController } from "#api/modules/plan/http/job/job.controller";
import { PLAN_ERROR_STATUS } from "#api/modules/plan/http/plan/plan.constants";
import { createPushController } from "#api/modules/plan/http/push/push.controller";
import { createTaskController } from "#api/modules/plan/http/task/task.controller";
import { emailChannel } from "#api/modules/plan/infrastructure/alert/alert.client";
import { lessonLibrary } from "#api/modules/plan/infrastructure/block/block.client";
import { blockRepository } from "#api/modules/plan/infrastructure/block/block.repository";
import { eveningRepository } from "#api/modules/plan/infrastructure/evening/evening.repository";
import { jobLinks } from "#api/modules/plan/infrastructure/job/job.client";
import { jobRepository } from "#api/modules/plan/infrastructure/job/job.repository";
import { pushChannel, readPushKey } from "#api/modules/plan/infrastructure/push/push.client";
import { pushRepository } from "#api/modules/plan/infrastructure/push/push.repository";
import { taskRepository } from "#api/modules/plan/infrastructure/task/task.repository";
import type { TErrorBody } from "#api/shared/http/http.types";

const plan: IPlan = {
  blocks: blockRepository,
  lessons: lessonLibrary,
  jobs: jobRepository,
  links: jobLinks,
  tasks: taskRepository,
  evenings: eveningRepository,
  subscriptions: pushRepository,
  channels: [emailChannel, pushChannel],
  pushKey: readPushKey(),
};

export const planErrors = new Elysia({ name: "plan.errors" })
  .error({ PLAN: PlanError })
  .onError({ as: "scoped" }, ({ code, error, status }) => {
    if (code !== "PLAN") {
      return undefined;
    }
    return status(PLAN_ERROR_STATUS[error.reason], {
      message: error.reason,
    } satisfies TErrorBody);
  });

export const sendEvening = sendEveningTasks(plan);

export function createPlanModule() {
  return new Elysia({ name: "plan" })
    .use(createBlockController(plan))
    .use(createJobController(plan))
    .use(createTaskController(plan))
    .use(createPushController(plan));
}
