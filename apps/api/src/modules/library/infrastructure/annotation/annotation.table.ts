import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const annotationsSearch = sqliteTable("annotations_search", {
  rowid: integer("rowid").notNull(),
  annotationId: integer("annotation_id").notNull(),
  itemId: integer("item_id").notNull(),
  quote: text("quote").notNull(),
  note: text("note").notNull(),
});
