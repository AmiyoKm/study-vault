import { sql } from "drizzle-orm";

import type { ITopicRepository } from "#api/modules/library/domain/topic/topic.interfaces";
import { topics } from "#api/modules/library/infrastructure/topic/topic.schema";
import { db } from "#api/shared/db/db.client";

export const topicRepository: ITopicRepository = {
  saveIcon: async ({ name, icon }) => {
    const rows = await db
      .insert(topics)
      .select(sql`select topic, ${icon} from items where topic = ${name} limit 1`)
      .onConflictDoUpdate({ target: topics.name, set: { icon } })
      .returning({ name: topics.name });
    return rows.length > 0;
  },
};
