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
import { cards, cardTopic } from "#api/modules/library/infrastructure/card/card.schema";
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
  const itemCounts = db
    .select({
      topic: items.topic,
      total: count().as("item_total"),
      opened:
        sql<number>`count(*) filter (where ${items.lastOpenedAt} is not null or ${items.isCompleted})`.as(
          "opened",
        ),
      completed: sql<number>`count(*) filter (where ${items.isCompleted})`.as("completed"),
    })
    .from(items)
    .groupBy(items.topic)
    .as("item_counts");
  const cardCounts = db
    .select({
      topic: sql<string>`${cardTopic}`.as("card_topic"),
      total: count().as("card_total"),
      mastered: sql<number>`count(*) filter (where ${cards.isMastered})`.as("mastered"),
    })
    .from(cards)
    .leftJoin(items, eq(items.id, cards.itemId))
    .groupBy(cardTopic)
    .as("card_counts");
  const topic = sql<string>`coalesce(${itemCounts.topic}, ${cardCounts.topic})`;
  return db
    .select({
      topic,
      icon: topics.icon,
      itemCount: sql<number>`coalesce(${itemCounts.total}, 0)`,
      openedItemCount: sql<number>`coalesce(${itemCounts.opened}, 0)`,
      completedItemCount: sql<number>`coalesce(${itemCounts.completed}, 0)`,
      cardCount: sql<number>`coalesce(${cardCounts.total}, 0)`,
      masteredCardCount: sql<number>`coalesce(${cardCounts.mastered}, 0)`,
    })
    .from(itemCounts)
    .fullJoin(cardCounts, eq(cardCounts.topic, itemCounts.topic))
    .leftJoin(topics, eq(topics.name, topic))
    .orderBy(asc(topic));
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
