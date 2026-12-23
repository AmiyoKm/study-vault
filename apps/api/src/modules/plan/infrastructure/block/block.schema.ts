import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { type EBlockKind, EBlockStatus } from "#api/modules/plan/domain/block/block.enums";

export const studyBlocks = sqliteTable(
  "study_blocks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    day: text("day").notNull(),
    title: text("title").notNull(),
    kind: text("kind").$type<EBlockKind>().notNull(),
    minutes: integer("minutes").notNull(),
    slug: text("slug").notNull(),
    status: text("status").$type<EBlockStatus>().notNull().default(EBlockStatus.PLANNED),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [index("study_blocks_day_idx").on(table.day)],
);
