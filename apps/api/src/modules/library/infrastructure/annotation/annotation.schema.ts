import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { EAnnotationKind } from "#api/modules/library/domain/annotation/annotation.enums";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";

export const annotations = sqliteTable(
  "annotations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    videoId: integer("video_id").references(() => videos.id, { onDelete: "cascade" }),
    kind: text("kind").$type<EAnnotationKind>().notNull(),
    anchor: text("anchor").notNull().default(""),
    timestampSeconds: integer("timestamp_seconds"),
    quote: text("quote").notNull().default(""),
    note: text("note").notNull().default(""),
    createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
    updatedAt: integer("updated_at").notNull().default(sql`(unixepoch())`),
  },
  (table) => [
    index("annotations_item_id_created_at_idx").on(table.itemId, table.createdAt),
    index("annotations_video_id_idx").on(table.videoId),
  ],
);
