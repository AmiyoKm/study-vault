import { isNull, sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

import { items } from "#api/modules/library/infrastructure/item/item.schema";

export const cards = sqliteTable(
  "cards",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemId: integer("item_id").references(() => items.id, { onDelete: "cascade" }),
    topic: text("topic"),
    prompt: text("prompt").notNull(),
    answer: text("answer").notNull(),
    dueDay: integer("due_day").notNull().default(0),
    reviewedDay: integer("reviewed_day"),
    stability: real("stability").notNull().default(0),
    difficulty: real("difficulty").notNull().default(0),
    trapDaysLeft: integer("trap_days_left").notNull().default(0),
    isMastered: integer("is_mastered", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    uniqueIndex("cards_item_id_prompt_idx").on(table.itemId, table.prompt),
    uniqueIndex("cards_prompt_idx").on(table.prompt).where(isNull(table.itemId)),
    index("cards_due_day_idx").on(table.dueDay),
  ],
);

export const cardTopic = sql<string>`coalesce(${items.topic}, ${cards.topic}, '')`;
