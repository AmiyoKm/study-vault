import { t } from "elysia";

import { LINK_MAX } from "#api/modules/plan/domain/job/job.constants";
import {
  PERSON_TEXT_MAX,
  TASK_BATCH_MAX,
  TASK_DRAFT_MAX,
  TASK_REASON_MAX,
} from "#api/modules/plan/domain/task/task.constants";
import { ETaskAnswer, ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { jobResponse, linkField } from "#api/modules/plan/http/job/job.model";
import { planPageQuery } from "#api/modules/plan/http/plan/plan.model";
import { REQUIRED_MULTILINE_TEXT_PATTERN, TEXT_PATTERN } from "#api/shared/http/http.constants";

export const taskListQuery = t.Object({
  ...planPageQuery.properties,
  status: t.Optional(t.Enum(ETaskStatus)),
});

export const tasksBody = t.Object({
  tasks: t.Array(
    t.Union([
      t.Object({ kind: t.Literal(ETaskKind.APPLY), jobUrl: linkField }),
      t.Object({
        kind: t.Literal(ETaskKind.MESSAGE),
        jobUrl: t.Optional(linkField),
        personName: t.String({ maxLength: PERSON_TEXT_MAX, pattern: TEXT_PATTERN }),
        personRole: t.String({ maxLength: PERSON_TEXT_MAX, pattern: TEXT_PATTERN }),
        personUrl: linkField,
        reason: t.String({ maxLength: TASK_REASON_MAX, pattern: TEXT_PATTERN }),
        draft: t.String({ maxLength: TASK_DRAFT_MAX, pattern: REQUIRED_MULTILINE_TEXT_PATTERN }),
      }),
    ]),
    { minItems: 1, maxItems: TASK_BATCH_MAX },
  ),
});

export const taskBody = t.Object({ status: t.Enum(ETaskAnswer) });

export const taskPageResponse = t.Object({
  tasks: t.Array(
    t.Object({
      id: t.Integer(),
      kind: t.Enum(ETaskKind),
      status: t.Enum(ETaskStatus),
      dueDay: t.String({ format: "date" }),
      personName: t.Nullable(t.String({ maxLength: PERSON_TEXT_MAX })),
      personRole: t.Nullable(t.String({ maxLength: PERSON_TEXT_MAX })),
      personUrl: t.Nullable(t.String({ maxLength: LINK_MAX })),
      reason: t.Nullable(t.String({ maxLength: TASK_REASON_MAX })),
      draft: t.Nullable(t.String({ maxLength: TASK_DRAFT_MAX })),
      job: t.Nullable(jobResponse),
    }),
  ),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});
