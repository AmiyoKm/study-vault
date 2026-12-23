import { eq, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { type ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { jobs } from "#api/modules/plan/infrastructure/job/job.schema";

export const tasks = sqliteTable(
  "tasks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind").$type<ETaskKind>().notNull(),
    status: text("status").$type<ETaskStatus>().notNull().default(ETaskStatus.QUEUED),
    step: integer("step").notNull().default(0),
    dueDay: text("due_day").notNull(),
    jobId: integer("job_id").references(() => jobs.id, { onDelete: "cascade" }),
    personName: text("person_name"),
    personRole: text("person_role"),
    personUrl: text("person_url"),
    reason: text("reason"),
    draft: text("draft"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("tasks_apply_idx")
      .on(table.jobId)
      .where(eq(table.kind, sql.raw("'apply'"))),
    uniqueIndex("tasks_message_idx")
      .on(table.personUrl)
      .where(eq(table.kind, sql.raw("'message'"))),
    index("tasks_job_id_idx").on(table.jobId),
    index("tasks_status_due_day_idx").on(table.status, table.dueDay),
  ],
);
