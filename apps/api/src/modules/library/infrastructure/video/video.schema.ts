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
  },
  (table) => [index("videos_item_id_position_idx").on(table.itemId, table.position)],
);
