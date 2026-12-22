import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import { items } from "#api/modules/library/infrastructure/item/item.schema";

export const videos = sqliteTable(
  "videos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull().unique(),
    position: integer("position").notNull(),
    title: text("title").notNull().default(""),
    resumeSeconds: integer("resume_seconds").notNull().default(0),
    durationSeconds: integer("duration_seconds").notNull().default(0),
    isWatched: integer("is_watched", { mode: "boolean" }).notNull().default(false),
    playedAt: integer("played_at"),
  },
  (table) => [
    index("videos_item_id_position_idx").on(table.itemId, table.position),
    index("videos_played_at_idx").on(table.playedAt),
  ],
);
