import { sql } from "drizzle-orm";
// biome-ignore lint/suspicious/noDeprecatedImports: only the array overload of primaryKey is deprecated
import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const items = sqliteTable(
  "items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    topic: text("topic").notNull(),
    day: integer("day"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("items_created_at_id_idx").on(table.createdAt, table.id),
    index("items_topic_idx").on(table.topic),
    index("items_day_idx").on(table.day),
  ],
);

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

export const labels = sqliteTable("labels", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const itemLabels = sqliteTable(
  "item_labels",
  {
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    labelId: integer("label_id")
      .notNull()
      .references(() => labels.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.itemId, table.labelId] }),
    index("item_labels_label_id_idx").on(table.labelId),
  ],
);
