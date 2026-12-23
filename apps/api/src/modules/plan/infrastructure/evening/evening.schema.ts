import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const evenings = sqliteTable("evenings", {
  day: text("day").primaryKey(),
  sendAt: integer("send_at").notNull(),
  claimedAt: integer("claimed_at"),
  sentAt: integer("sent_at"),
});
