import { and, asc, count, eq, inArray, ne, sql } from "drizzle-orm";

import type { IVideoRepository } from "#api/modules/library/domain/video/video.interfaces";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

export const videoColumns = {
  fileName: videos.fileName,
  title: videos.title,
  itemSlug: items.slug,
  itemTitle: sql<string>`${items.title}`.as("item_title"),
  resumeSeconds: videos.resumeSeconds,
  durationSeconds: videos.durationSeconds,
  isWatched: videos.isWatched,
};

export const videoRepository: IVideoRepository = {
  findPage: async ({ page, pageSize }) => {
    const [rows, [totals]] = await db.batch([
      db
        .select(videoColumns)
        .from(videos)
        .innerJoin(items, eq(items.id, videos.itemId))
        .orderBy(asc(items.slug), asc(videos.position))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ total: count() }).from(videos),
    ]);
    return { videos: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  saveProgress: async (name, progress, isNearEnd) => {
    const rows = await db
      .update(videos)
      .set({
        ...progress,
        isWatched: sql`${videos.isWatched} or ${isNearEnd}`,
        playedAt: sql`(unixepoch())`,
      })
      .where(eq(videos.fileName, name))
      .returning({ id: videos.id });
    return rows.length > 0;
  },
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
