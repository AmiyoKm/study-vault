import { eq } from "drizzle-orm";

import type { IPushRepository } from "#api/modules/plan/domain/push/push.interfaces";
import { pushSubscriptions } from "#api/modules/plan/infrastructure/push/push.schema";
import { db } from "#api/shared/db/db.client";

export const pushRepository: IPushRepository = {
  save: async ({ endpoint, keys }) => {
    await db.batch([
      db
        .insert(pushSubscriptions)
        .values({ endpoint, ...keys })
        .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: keys }),
    ]);
  },
  findAll: async () => {
    const rows = await db.select().from(pushSubscriptions);
    return rows.map(({ endpoint, p256dh, auth }) => ({ endpoint, keys: { p256dh, auth } }));
  },
  remove: async (endpoint) => {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  },
};
