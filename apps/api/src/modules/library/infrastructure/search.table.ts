import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const search = sqliteTable("search", {
  itemId: integer("item_id").notNull(),
  videoId: integer("video_id"),
  anchor: text("anchor"),
  startSeconds: real("start_seconds"),
  heading: text("heading").notNull(),
  body: text("body").notNull(),
});
