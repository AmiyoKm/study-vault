import { and, asc, count, desc, eq, inArray, lte, ne, type SQL, sql } from "drizzle-orm";

import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { FOLLOWED_JOB_STATUSES } from "#api/modules/plan/domain/task/task.constants";
import { ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import type { ITaskRepository } from "#api/modules/plan/domain/task/task.interfaces";
import { jobColumns } from "#api/modules/plan/infrastructure/job/job.constants";
import { jobs } from "#api/modules/plan/infrastructure/job/job.schema";
import { tasks } from "#api/modules/plan/infrastructure/task/task.schema";
import { db } from "#api/shared/db/db.client";

const updatedAt = sql`(unixepoch())`;

function selectTasks() {
  return db
    .select({
      id: tasks.id,
      kind: tasks.kind,
      status: tasks.status,
      dueDay: tasks.dueDay,
      personName: tasks.personName,
      personRole: tasks.personRole,
      personUrl: tasks.personUrl,
      reason: tasks.reason,
      draft: tasks.draft,
      job: jobColumns,
    })
    .from(tasks)
    .leftJoin(jobs, eq(jobs.id, tasks.jobId));
}

function whereSent(id: number): SQL | undefined {
  return and(eq(tasks.id, id), eq(tasks.status, ETaskStatus.SENT));
}

function whereDue(today: string): SQL | undefined {
  return and(eq(tasks.status, ETaskStatus.QUEUED), lte(tasks.dueDay, today));
}

async function changeSent(id: number, change: Partial<typeof tasks.$inferInsert>) {
  const rows = await db
    .update(tasks)
    .set({ ...change, updatedAt })
    .where(whereSent(id))
    .returning({ id: tasks.id });
  return rows.length > 0;
}

export const taskRepository: ITaskRepository = {
  addAll: async (input, today) => {
    await db.batch([
      db
        .insert(tasks)
        .select(sql`
        select null, value ->> 'kind', ${ETaskStatus.QUEUED}, 0, ${today}, ${jobs.id},
          value ->> 'personName', value ->> 'personRole', value ->> 'personUrl',
          value ->> 'reason', value ->> 'draft', unixepoch(), unixepoch()
        from json_each(${JSON.stringify(input)}) left join ${jobs} on ${jobs.url} = value ->> 'jobUrl'
        where ${jobs.status} is not ${EJobStatus.CLOSED}
          and (value ->> 'kind' <> ${ETaskKind.APPLY} or ${jobs.status} = ${EJobStatus.FOUND})
        order by json_each.key`)
        .onConflictDoUpdate({
          target: tasks.personUrl,
          targetWhere: eq(tasks.kind, sql.raw(`'${ETaskKind.MESSAGE}'`)),
          set: {
            jobId: sql`coalesce(excluded.job_id, ${tasks.jobId})`,
            personName: sql`excluded.person_name`,
            personRole: sql`excluded.person_role`,
            reason: sql`excluded.reason`,
            draft: sql`excluded.draft`,
            updatedAt: sql`excluded.updated_at`,
          },
          setWhere: eq(tasks.status, ETaskStatus.QUEUED),
        })
        .onConflictDoNothing(),
    ]);
  },
  findPage: async ({ page, pageSize, status }) => {
    const isListed = status && eq(tasks.status, status);
    const [rows, [totals]] = await Promise.all([
      selectTasks()
        .where(isListed)
        .orderBy(desc(tasks.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ total: count() }).from(tasks).where(isListed),
    ]);
    return { tasks: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  findFollowUps: (today, limit) =>
    selectTasks()
      .where(and(whereDue(today), eq(tasks.kind, ETaskKind.FOLLOW_UP)))
      .orderBy(asc(tasks.dueDay), asc(tasks.id))
      .limit(limit),
  findNext: (today, limit) =>
    selectTasks()
      .where(and(whereDue(today), ne(tasks.kind, ETaskKind.FOLLOW_UP)))
      .orderBy(asc(tasks.dueDay), asc(tasks.id))
      .limit(limit),
  findStep: async (id) => {
    const [row] = await db
      .select({ step: tasks.step })
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);
    return row?.step ?? null;
  },
  finish: async (id, today, followUpDay) => {
    const [, , rows] = await db.batch([
      db.insert(tasks).select(sql`
        select null, ${ETaskKind.FOLLOW_UP}, ${ETaskStatus.QUEUED}, ${tasks.step} + 1, ${followUpDay},
          ${tasks.jobId}, ${tasks.personName}, ${tasks.personRole}, ${tasks.personUrl}, ${tasks.reason},
          null, unixepoch(), unixepoch()
        from ${tasks} left join ${jobs} on ${jobs.id} = ${tasks.jobId}
        where ${whereSent(id)} and ${followUpDay} is not null
          and (${tasks.jobId} is null or ${inArray(jobs.status, FOLLOWED_JOB_STATUSES)})`),
      db
        .update(jobs)
        .set({ status: EJobStatus.APPLIED, appliedDay: today, updatedAt })
        .where(
          and(
            eq(jobs.status, EJobStatus.FOUND),
            sql`${jobs.id} = (
              select ${tasks.jobId} from ${tasks}
              where ${whereSent(id)} and ${eq(tasks.kind, ETaskKind.APPLY)}
            )`,
          ),
        ),
      db
        .update(tasks)
        .set({ status: ETaskStatus.DONE, updatedAt })
        .where(whereSent(id))
        .returning({ id: tasks.id }),
    ]);
    return rows.length > 0;
  },
  postpone: (id, dueDay) => changeSent(id, { status: ETaskStatus.QUEUED, dueDay }),
  skip: (id) => changeSent(id, { status: ETaskStatus.SKIPPED }),
};
