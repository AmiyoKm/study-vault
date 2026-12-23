import { and, count, desc, eq, inArray, isNull, type SQL, sql } from "drizzle-orm";

import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import type { IJobChange, IJobRepository } from "#api/modules/plan/domain/job/job.interfaces";
import { OPEN_TASK_STATUSES, TASK_RESULTS } from "#api/modules/plan/domain/task/task.constants";
import { ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { jobColumns } from "#api/modules/plan/infrastructure/job/job.constants";
import { jobs } from "#api/modules/plan/infrastructure/job/job.schema";
import { tasks } from "#api/modules/plan/infrastructure/task/task.schema";
import { db } from "#api/shared/db/db.client";

const updatedAt = sql`(unixepoch())`;

function whereListed(status: EJobStatus | undefined): SQL | undefined {
  return status && eq(jobs.status, status);
}

function toAppliedDay({ status, today }: IJobChange): SQL | string | null {
  if (status === EJobStatus.FOUND) {
    return null;
  }
  if (status === EJobStatus.APPLIED) {
    return sql`coalesce(${jobs.appliedDay}, ${today})`;
  }
  return sql`${jobs.appliedDay}`;
}

function whereFollowsStatus(status: EJobStatus): SQL | undefined {
  if (status === EJobStatus.FOUND) {
    return isNull(tasks.personName);
  }
  return undefined;
}

export const jobRepository: IJobRepository = {
  saveAll: async (input) => {
    await db.batch([
      db
        .insert(jobs)
        .select(sql`
        select null, value ->> 'url', value ->> 'company', value ->> 'role', value ->> 'place',
          value ->> 'salary', value ->> 'reason', ${EJobStatus.FOUND}, null, unixepoch(), unixepoch()
        from json_each(${JSON.stringify(input)}) where true`)
        .onConflictDoUpdate({
          target: jobs.url,
          set: {
            company: sql`excluded.company`,
            role: sql`excluded.role`,
            place: sql`excluded.place`,
            salary: sql`excluded.salary`,
            reason: sql`excluded.reason`,
            updatedAt: sql`excluded.updated_at`,
          },
        }),
    ]);
  },
  hasAll: async (urls) => {
    const [found] = await db
      .select({ total: count() })
      .from(jobs)
      .where(inArray(jobs.url, sql`(select value from json_each(${JSON.stringify(urls)}))`));
    return found?.total === urls.length;
  },
  findPage: async ({ page, pageSize, status }) => {
    const isListed = whereListed(status);
    const [rows, [totals]] = await db.batch([
      db
        .select(jobColumns)
        .from(jobs)
        .where(isListed)
        .orderBy(desc(jobs.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ total: count() }).from(jobs).where(isListed),
    ]);
    return { jobs: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  change: async (id, change) => {
    const results = Object.entries(TASK_RESULTS[change.status]).map(([kind, status]) =>
      db
        .update(tasks)
        .set({ status, updatedAt })
        .where(
          and(
            eq(tasks.jobId, id),
            sql`${tasks.kind} = ${kind}`,
            inArray(tasks.status, OPEN_TASK_STATUSES),
            whereFollowsStatus(change.status),
          ),
        ),
    );
    const [, rows] = await db.batch([
      db.insert(tasks).select(sql`
        select null, ${ETaskKind.FOLLOW_UP}, ${ETaskStatus.QUEUED}, 1, ${change.followUpDay}, ${jobs.id},
          null, null, null, null, null, unixepoch(), unixepoch()
        from ${jobs}
        where ${jobs.id} = ${id} and ${jobs.status} <> ${EJobStatus.APPLIED}
          and ${change.status} = ${EJobStatus.APPLIED}
          and not exists (
            select 1 from ${tasks}
            where ${tasks.jobId} = ${id} and ${tasks.kind} = ${ETaskKind.FOLLOW_UP}
              and ${tasks.personName} is null and ${tasks.status} <> ${ETaskStatus.SKIPPED}
          )`),
      db
        .update(jobs)
        .set({
          status: change.status,
          appliedDay: toAppliedDay(change),
          updatedAt,
        })
        .where(eq(jobs.id, id))
        .returning({ id: jobs.id }),
      ...results,
    ]);
    return rows.length > 0;
  },
};
