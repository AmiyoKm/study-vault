import { and, asc, count, eq, inArray, isNotNull, ne, or, type SQL, sql } from "drizzle-orm";

import type {
  IVideoPageRequest,
  IVideoRepository,
} from "#api/modules/library/domain/video/video.interfaces";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

function whereMatching({ terms, expression }: IVideoPageRequest): SQL | undefined {
  if (terms.length === 0) {
    return undefined;
  }
  const names = sql`lower(${videos.title} || ' ' || ${items.title} || ' ' || ${items.topic})`;
  return or(
    sql`not exists (
      select 1 from json_each(${JSON.stringify(terms)}) as term where instr(${names}, term.value) = 0
    )`,
    sql`${videos.id} in (select video_id from search where search match ${expression})`,
  );
}

export const videoColumns = {
  fileName: videos.fileName,
  title: videos.title,
  itemSlug: items.slug,
  itemTitle: sql<string>`${items.title}`.as("item_title"),
  itemTopic: items.topic,
  resumeSeconds: videos.resumeSeconds,
  durationSeconds: videos.durationSeconds,
  isWatched: videos.isWatched,
};

export const videoRepository: IVideoRepository = {
  findPage: async (request) => {
    const { page, pageSize } = request;
    const matching = whereMatching(request);
    const [rows, [totals]] = await db.batch([
      db
        .select(videoColumns)
        .from(videos)
        .innerJoin(items, eq(items.id, videos.itemId))
        .where(matching)
        .orderBy(asc(items.slug), asc(videos.position))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db
        .select({ total: count() })
        .from(videos)
        .innerJoin(items, eq(items.id, videos.itemId))
        .where(matching),
    ]);
    return { videos: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  findByItemSlug: async (slug) => {
    const [[item], rows] = await db.batch([
      db.select({ id: items.id }).from(items).where(eq(items.slug, slug)).limit(1),
      db
        .select({
          fileName: videos.fileName,
          title: videos.title,
          position: videos.position,
          resumeSeconds: videos.resumeSeconds,
          isWatched: videos.isWatched,
          hasSubtitles: sql<number>`exists (
            select 1 from search
            where search.video_id = ${videos.id} and search.start_seconds is not null
          )`,
        })
        .from(videos)
        .innerJoin(items, eq(items.id, videos.itemId))
        .where(eq(items.slug, slug))
        .orderBy(asc(videos.position), asc(videos.id)),
    ]);
    if (!item) {
      return null;
    }
    return rows.map((row) => ({ ...row, hasSubtitles: Boolean(row.hasSubtitles) }));
  },
  findSubtitles: async (name) => {
    const [video] = await db
      .select({ id: videos.id, fileName: videos.fileName, title: videos.title })
      .from(videos)
      .where(eq(videos.fileName, name))
      .limit(1);
    if (!video) {
      return null;
    }
    const rows = await db
      .select({ startSeconds: search.startSeconds, text: search.body })
      .from(search)
      .where(and(eq(search.videoId, video.id), isNotNull(search.startSeconds)))
      .orderBy(asc(search.startSeconds), asc(sql`rowid`));
    const cues = rows
      .filter((row): row is { startSeconds: number; text: string } => row.startSeconds !== null)
      .map((row) => ({ startSeconds: Number(row.startSeconds), text: row.text }));
    return { fileName: video.fileName, title: video.title, cues };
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
    const rows = await videoRepository.findByItemSlug(slug);
    return rows?.map((row) => row.fileName) ?? [];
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
