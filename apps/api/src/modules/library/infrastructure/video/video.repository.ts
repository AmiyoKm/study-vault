import { and, asc, eq, inArray, ne, sql } from "drizzle-orm";

import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

export const videoRepository: IVideoRepository = {
  findNames: async (slug) => {
    const rows = await db
      .select({ fileName: videos.fileName })
      .from(videos)
      .innerJoin(items, eq(items.id, videos.itemId))
      .where(eq(items.slug, slug))
      .orderBy(asc(videos.position));
    return rows.map((row) => row.fileName);
  },
  isUsedElsewhere: async (slug, names) => {
    const rows = await db
      .select({ id: videos.id })
      .from(videos)
      .innerJoin(items, eq(items.id, videos.itemId))
      .where(
        and(
          inArray(videos.fileName, sql`(select value from json_each(${JSON.stringify(names)}))`),
          ne(items.slug, slug),
        ),
      )
      .limit(1);
    return rows.length > 0;
  },
  replaceSubtitles: async (name, subtitles) => {
    await db.batch([
      db
        .delete(search)
        .where(
          inArray(
            search.videoId,
            db.select({ id: videos.id }).from(videos).where(eq(videos.fileName, name)),
          ),
        ),
      db.insert(search).select(sql`
        select videos.item_id, videos.id, null, value ->> 'startSeconds', '', value ->> 'text'
        from videos, json_each(${JSON.stringify(subtitles)})
        where videos.file_name = ${name}`),
    ]);
  },
};
