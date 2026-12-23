import { and, asc, desc, eq, inArray, isNull, notInArray, type SQL, sql } from "drizzle-orm";

import type {
  IChapterSection,
  IChapterVideo,
} from "#api/modules/library/domain/chapter/chapter.interfaces";
import { ITEM_COMPLETE_PERCENT } from "#api/modules/library/domain/item/item.constants";
import type {
  IItemRepository,
  IItemSelection,
} from "#api/modules/library/domain/item/item.interfaces";
import { annotations } from "#api/modules/library/infrastructure/annotation/annotation.schema";
import { annotationsSearch } from "#api/modules/library/infrastructure/annotation/annotation.table";
import { itemLabels, items, labels } from "#api/modules/library/infrastructure/item/item.schema";
import { search } from "#api/modules/library/infrastructure/search/search.table";
import { topics } from "#api/modules/library/infrastructure/topic/topic.schema";
import { videos } from "#api/modules/library/infrastructure/video/video.schema";
import { db } from "#api/shared/db/db.client";

const itemColumns = {
  id: items.id,
  slug: items.slug,
  title: items.title,
  topic: items.topic,
  isSaved: items.isSaved,
  lastAnchor: items.lastAnchor,
  readPercent: items.readPercent,
  isCompleted: items.isCompleted,
};

function itemIdOf(slug: string): SQL {
  return sql`(select ${items.id} from ${items} where ${items.slug} = ${slug})`;
}

function valuesOf(list: unknown[]): SQL {
  return sql`json_each(${JSON.stringify(list)})`;
}

function itemIdsMatching(expression: string): SQL {
  return sql`(
    select item_id from search where search match ${expression}
    union
    select item_id from annotations_search where annotations_search match ${expression}
  )`;
}

function itemIdsWithLabel(label: string) {
  return db
    .select({ itemId: itemLabels.itemId })
    .from(itemLabels)
    .innerJoin(labels, eq(labels.id, itemLabels.labelId))
    .where(eq(labels.name, label));
}

function whereSelected({ expression, label, topic, isSaved }: IItemSelection): SQL | undefined {
  const conditions: SQL[] = [];
  if (expression) {
    conditions.push(sql`${items.id} in ${itemIdsMatching(expression)}`);
  }
  if (label !== undefined) {
    conditions.push(inArray(items.id, itemIdsWithLabel(label)));
  }
  if (topic !== undefined) {
    conditions.push(eq(items.topic, topic));
  }
  if (isSaved !== undefined) {
    conditions.push(eq(items.isSaved, isSaved));
  }
  return and(...conditions);
}

function rankedItems(expression: string): SQL {
  if (!expression) {
    return sql`(select null as item_id, null as best_rank) as ranked`;
  }
  return sql`(
    select item_id, min(score) as best_rank
    from (
      select item_id, rank - 1000 as score from search where search match ${expression}
      union all
      select item_id, rank as score from annotations_search where annotations_search match ${expression}
    )
    group by item_id
  ) as ranked`;
}

function orderOf(expression: string): SQL[] {
  const newestFirst = [desc(items.createdAt), desc(items.id)];
  if (!expression) {
    return newestFirst;
  }
  return [sql`ranked.best_rank`, ...newestFirst];
}

async function findLabelNames(itemIds: number[]): Promise<Map<number, string[]>> {
  if (itemIds.length === 0) {
    return new Map();
  }
  const rows = await db
    .select({ itemId: itemLabels.itemId, name: labels.name })
    .from(itemLabels)
    .innerJoin(labels, eq(labels.id, itemLabels.labelId))
    .where(inArray(itemLabels.itemId, itemIds))
    .orderBy(asc(labels.name));
  const grouped = Map.groupBy(rows, (row) => row.itemId);
  return new Map([...grouped].map(([itemId, group]) => [itemId, group.map((row) => row.name)]));
}

async function withLabels<TRow extends { id: number }>(rows: TRow[]) {
  const names = await findLabelNames(rows.map((row) => row.id));
  return rows.map((row) => ({ ...row, labels: names.get(row.id) ?? [] }));
}

function replaceLabels(slug: string, names: string[] | undefined) {
  if (!names) {
    return [];
  }
  const nameList = valuesOf(names);
  return [
    db.delete(itemLabels).where(eq(itemLabels.itemId, itemIdOf(slug))),
    db
      .insert(labels)
      .select(sql`select null, value from ${nameList} where true`)
      .onConflictDoNothing(),
    db
      .insert(itemLabels)
      .select(
        sql`select ${itemIdOf(slug)}, id from labels where name in (select value from ${nameList})`,
      ),
    deleteUnusedLabels(),
  ];
}

function deleteUnusedLabels() {
  return db
    .delete(labels)
    .where(sql`${labels.id} not in (select ${itemLabels.labelId} from ${itemLabels})`);
}

function replaceTitle(slug: string, title: string | undefined) {
  if (title === undefined) {
    return [];
  }
  return [
    db
      .update(search)
      .set({ heading: title })
      .where(and(eq(search.itemId, itemIdOf(slug)), isNull(search.videoId), eq(search.anchor, ""))),
  ];
}

function replaceVideos(slug: string, chapterVideos: IChapterVideo[]) {
  const itemId = itemIdOf(slug);
  const videoList = valuesOf(chapterVideos);
  const isUnused = and(
    eq(videos.itemId, itemId),
    notInArray(videos.fileName, sql`(select value ->> 'fileName' from ${videoList})`),
  );
  return [
    db
      .delete(search)
      .where(inArray(search.videoId, db.select({ id: videos.id }).from(videos).where(isUnused))),
    db.delete(annotationsSearch).where(
      sql`rowid in (${db
        .select({ id: annotations.id })
        .from(annotations)
        .where(
          inArray(annotations.videoId, db.select({ id: videos.id }).from(videos).where(isUnused)),
        )})`,
    ),
    db.delete(videos).where(isUnused),
    db
      .insert(videos)
      .select(sql`
        select null, ${itemId}, value ->> 'fileName', key + 1, value ->> 'title', 0, 0, false, null
        from ${videoList} where true`)
      .onConflictDoUpdate({
        target: videos.fileName,
        set: { position: sql`excluded.position`, title: sql`excluded.title` },
      }),
  ];
}

function replaceSections(slug: string, sections: IChapterSection[]) {
  const itemId = itemIdOf(slug);
  return [
    db.delete(search).where(and(eq(search.itemId, itemId), isNull(search.videoId))),
    db.insert(search).select(sql`
      select ${itemId}, null, value ->> 'anchor', null, value ->> 'heading', value ->> 'body'
      from ${valuesOf(sections)}`),
  ];
}

export const itemRepository: IItemRepository = {
  findPage: async ({ page, pageSize, ...selection }) =>
    withLabels(
      await db
        .select(itemColumns)
        .from(items)
        .leftJoin(rankedItems(selection.expression), sql`ranked.item_id = ${items.id}`)
        .where(whereSelected(selection))
        .orderBy(...orderOf(selection.expression))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
    ),
  count: (selection) => db.$count(items, whereSelected(selection)),
  findBySlug: async (slug) => {
    const [item] = await withLabels(
      await db.select(itemColumns).from(items).where(eq(items.slug, slug)).limit(1),
    );
    return item;
  },
  findFacets: async () => {
    const [labelRows, topicList] = await db.batch([
      db.select({ name: labels.name }).from(labels).orderBy(asc(labels.name)),
      db
        .selectDistinct({ name: sql<string>`${items.topic}`.as("name"), icon: topics.icon })
        .from(items)
        .leftJoin(topics, eq(topics.name, items.topic))
        .orderBy(asc(items.topic)),
    ]);
    return {
      labels: labelRows.map((row) => row.name),
      topics: topicList,
    };
  },
  save: async ({ slug, title, topic, labels: labelNames, sections, videos: chapterVideos }) => {
    await db.batch([
      db
        .insert(items)
        .values({ slug, title, topic })
        .onConflictDoUpdate({
          target: items.slug,
          set: { title, topic, updatedAt: sql`(unixepoch())` },
        }),
      ...replaceVideos(slug, chapterVideos),
      ...replaceSections(slug, sections),
      ...replaceTitle(slug, title),
      ...replaceLabels(slug, labelNames),
    ]);
  },
  update: async (slug, { title, topic, isSaved, isCompleted, labels: labelNames }) => {
    await db.batch([
      db
        .update(items)
        .set({ title, topic, isSaved, isCompleted, updatedAt: sql`(unixepoch())` })
        .where(eq(items.slug, slug)),
      ...replaceTitle(slug, title),
      ...replaceLabels(slug, labelNames),
    ]);
  },
  saveVisit: async (slug) => {
    await db.update(items).set({ lastOpenedAt: sql`(unixepoch())` }).where(eq(items.slug, slug));
  },
  saveProgress: async (slug, { lastAnchor, readPercent }, isNearEnd) => {
    const rows = await db
      .update(items)
      .set({
        lastAnchor,
        readPercent: sql`max(${items.readPercent}, ${readPercent})`,
        isCompleted: sql`${items.isCompleted} or (${items.readPercent} < ${ITEM_COMPLETE_PERCENT} and ${isNearEnd})`,
        lastOpenedAt: sql`(unixepoch())`,
      })
      .where(eq(items.slug, slug))
      .returning({ id: items.id });
    return rows.length > 0;
  },
  remove: async (slug) => {
    await db.batch([
      db.delete(search).where(eq(search.itemId, itemIdOf(slug))),
      db.delete(annotationsSearch).where(eq(annotationsSearch.itemId, itemIdOf(slug))),
      db.delete(items).where(eq(items.slug, slug)),
      deleteUnusedLabels(),
    ]);
  },
};
