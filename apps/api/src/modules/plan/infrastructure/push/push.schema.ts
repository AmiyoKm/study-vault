import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { t } from "elysia";

import { VAPID_COORDINATE_LENGTH } from "#api/modules/plan/infrastructure/push/push.constants";
import { BASE64URL_PATTERN } from "#api/shared/http/http.constants";

const vapidCoordinate = t.String({
  minLength: VAPID_COORDINATE_LENGTH,
  maxLength: VAPID_COORDINATE_LENGTH,
  pattern: BASE64URL_PATTERN,
});

export const pushSubscriptions = sqliteTable("push_subscriptions", {
  endpoint: text("endpoint").primaryKey(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: integer("created_at").notNull().default(sql`(unixepoch())`),
});

export const vapidKey = t.Object({ x: vapidCoordinate, y: vapidCoordinate });
