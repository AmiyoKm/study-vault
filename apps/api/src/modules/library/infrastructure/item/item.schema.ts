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
    isSaved: integer("is_saved", { mode: "boolean" }).notNull().default(false),
    lastAnchor: text("last_anchor").notNull().default(""),
    readPercent: integer("read_percent").notNull().default(0),
    isCompleted: integer("is_completed", { mode: "boolean" }).notNull().default(false),
    lastOpenedAt: integer("last_opened_at"),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("items_created_at_id_idx").on(table.createdAt, table.id),
    index("items_last_opened_at_idx").on(table.lastOpenedAt),
    index("items_topic_idx").on(table.topic),
  ],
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
