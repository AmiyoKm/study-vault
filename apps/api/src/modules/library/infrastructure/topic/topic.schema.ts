import { sqliteTable, text } from "drizzle-orm/sqlite-core";

import { TOPIC_ICONS } from "#api/modules/library/domain/topic/topic.constants";

export const topics = sqliteTable("topics", {
  name: text("name").primaryKey(),
  icon: text("icon", { enum: TOPIC_ICONS }).notNull(),
});
