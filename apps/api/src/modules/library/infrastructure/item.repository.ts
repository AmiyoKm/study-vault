import { desc } from "drizzle-orm";

import type { IItemRepository } from "#api/modules/library/domain/item.interfaces";
import { items } from "#api/modules/library/infrastructure/item.schema";
import { db } from "#api/shared/db/db.client";

export const itemRepository: IItemRepository = {
  findPage: ({ page, pageSize }) =>
    db
      .select({
        id: items.id,
        slug: items.slug,
        title: items.title,
        topic: items.topic,
        day: items.day,
      })
      .from(items)
      .orderBy(desc(items.createdAt), desc(items.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
  count: () => db.$count(items),
};
