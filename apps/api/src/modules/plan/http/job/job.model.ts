import { t } from "elysia";

import {
  JOB_BATCH_MAX,
  JOB_REASON_MAX,
  JOB_TEXT_MAX,
  LINK_MAX,
} from "#api/modules/plan/domain/job/job.constants";
import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { planPageQuery } from "#api/modules/plan/http/plan/plan.model";
import { LINK_PATTERN, TEXT_PATTERN } from "#api/shared/http/http.constants";

const textField = t.String({ maxLength: JOB_TEXT_MAX, pattern: TEXT_PATTERN });

export const linkField = t.String({ maxLength: LINK_MAX, pattern: LINK_PATTERN });

export const jobListQuery = t.Object({
  ...planPageQuery.properties,
  status: t.Optional(t.Enum(EJobStatus)),
});

export const jobsBody = t.Object({
  jobs: t.Array(
    t.Object({
      url: linkField,
      company: textField,
      role: textField,
      place: textField,
      salary: t.Nullable(textField),
      reason: t.String({ maxLength: JOB_REASON_MAX, pattern: TEXT_PATTERN }),
    }),
    { minItems: 1, maxItems: JOB_BATCH_MAX },
  ),
});

export const jobBody = t.Object({ status: t.Enum(EJobStatus) });

export const jobResponse = t.Object({
  id: t.Integer(),
  url: t.String({ maxLength: LINK_MAX }),
  company: t.String({ maxLength: JOB_TEXT_MAX }),
  role: t.String({ maxLength: JOB_TEXT_MAX }),
  place: t.String({ maxLength: JOB_TEXT_MAX }),
  salary: t.Nullable(t.String({ maxLength: JOB_TEXT_MAX })),
  reason: t.String({ maxLength: JOB_REASON_MAX }),
  status: t.Enum(EJobStatus),
  appliedDay: t.Nullable(t.String({ format: "date" })),
});

export const jobPageResponse = t.Object({
  jobs: t.Array(jobResponse),
  page: t.Integer(),
  pageSize: t.Integer(),
  total: t.Integer(),
});
