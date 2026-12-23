import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";

export const jobs = sqliteTable(
  "jobs",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    url: text("url").notNull().unique(),
    company: text("company").notNull(),
    role: text("role").notNull(),
    place: text("place").notNull(),
    salary: text("salary"),
    reason: text("reason").notNull(),
    status: text("status").$type<EJobStatus>().notNull().default(EJobStatus.FOUND),
    appliedDay: text("applied_day"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [index("jobs_status_idx").on(table.status)],
);
