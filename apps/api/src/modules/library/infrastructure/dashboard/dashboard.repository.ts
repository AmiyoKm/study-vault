import { and, asc, count, desc, eq, gt, isNotNull, isNull, lte, sql } from "drizzle-orm";

import {
  NEW_ITEMS_MAX,
  NEXT_ITEMS_MAX,
  RECENT_ITEMS_MAX,
  REVIEW_AFTER_SECONDS,
  REVIEW_ITEMS_MAX,
  STARTED_VIDEOS_MAX,
} from "#api/modules/library/domain/dashboard/dashboard.constants";
import type { IDashboardRepository } from "#api/modules/library/domain/dashboard/dashboard.interfaces";
import { cards } from "#api/modules/library/infrastructure/card/card.schema";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { topics } from "#api/modules/library/infrastructure/topic/topic.schema";
import { videoColumns } from "#api/modules/library/infrastructure/video/video.repository";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

const dashboardItemColumns = {
  slug: items.slug,
  title: items.title,
  topic: items.topic,
  createdAt: items.createdAt,
  lastOpenedAt: items.lastOpenedAt,
  lastAnchor: items.lastAnchor,
  readPercent: items.readPercent,
  isCompleted: items.isCompleted,
};

const lastOpenedSlug = sql`(
  select slug from items
  where last_opened_at is not null
  order by last_opened_at desc, id desc
  limit 1
)`;

function selectItemGroups() {
  const columns = dashboardItemColumns;
  return [
    db
      .select(columns)
      .from(items)
      .where(isNotNull(items.lastOpenedAt))
      .orderBy(desc(items.lastOpenedAt), desc(items.id))
      .limit(RECENT_ITEMS_MAX),
    db
      .select(columns)
      .from(items)
      .where(isNull(items.lastOpenedAt))
      .orderBy(sql`${items.slug} < coalesce(${lastOpenedSlug}, '')`, asc(items.slug))
      .limit(NEXT_ITEMS_MAX),
    db
      .select(columns)
      .from(items)
      .where(sql`${items.lastOpenedAt} < unixepoch() - ${REVIEW_AFTER_SECONDS}`)
      .orderBy(asc(items.lastOpenedAt), asc(items.id))
      .limit(REVIEW_ITEMS_MAX),
    db
      .select(columns)
      .from(items)
      .orderBy(desc(items.createdAt), desc(items.id))
      .limit(NEW_ITEMS_MAX),
  ] as const;
}

function selectStartedVideos() {
  return db
    .select(videoColumns)
    .from(videos)
    .innerJoin(items, eq(items.id, videos.itemId))
    .where(and(eq(videos.isWatched, false), gt(videos.resumeSeconds, 0)))
    .orderBy(desc(videos.playedAt), desc(videos.id))
    .limit(STARTED_VIDEOS_MAX);
}

function countTopics() {
  return db
    .select({
      topic: items.topic,
      icon: topics.icon,
      itemCount: count(),
      openedItemCount: sql<number>`count(*) filter (where ${items.lastOpenedAt} is not null or ${items.isCompleted})`,
      completedItemCount: sql<number>`count(*) filter (where ${items.isCompleted})`,
    })
    .from(items)
    .leftJoin(topics, eq(topics.name, items.topic))
    .groupBy(items.topic)
    .orderBy(asc(items.topic));
}

function countVideos() {
  return db
    .select({
      videoCount: count(),
      watchedVideoCount: sql<number>`count(*) filter (where ${videos.isWatched})`,
    })
    .from(videos);
}

function countDueCards(day: number) {
  return db.select({ dueCardCount: count() }).from(cards).where(lte(cards.dueDay, day));
}

export const dashboardRepository: IDashboardRepository = {
  find: async (day) => {
    const [
      recentItems,
      nextItems,
      reviewItems,
      newItems,
      startedVideos,
      topicList,
      [totals],
      [cardTotals],
    ] = await db.batch([
      ...selectItemGroups(),
      selectStartedVideos(),
      countTopics(),
      countVideos(),
      countDueCards(day),
    ]);
    return {
      recentItems,
      nextItems,
      reviewItems,
      newItems,
      startedVideos,
      topics: topicList,
      videoCount: totals?.videoCount ?? 0,
      watchedVideoCount: totals?.watchedVideoCount ?? 0,
      dueCardCount: cardTotals?.dueCardCount ?? 0,
    };
  },
};
