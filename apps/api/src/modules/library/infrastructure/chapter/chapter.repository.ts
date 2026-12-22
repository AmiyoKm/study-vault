import { and, asc, eq, isNull, sql } from "drizzle-orm";

import type { IChapterRepository } from "#api/modules/library/domain/chapter/chapter.interfaces";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { db } from "#api/shared/db/db.client";

const headingColumns = {
  anchor: sql<string>`${search.anchor}`,
  heading: search.heading,
};

export const chapterRepository: IChapterRepository = {
  findSections: (itemId) =>
    db
      .select(headingColumns)
      .from(search)
      .where(and(eq(search.itemId, itemId), isNull(search.videoId)))
      .orderBy(asc(sql`search.rowid`)),
  findSection: async (slug, anchor) => {
    const [section] = await db
      .select({ ...headingColumns, body: search.body })
      .from(search)
      .innerJoin(items, eq(items.id, search.itemId))
      .where(and(eq(items.slug, slug), isNull(search.videoId), eq(search.anchor, anchor)))
      .limit(1);
    return section;
  },
};
