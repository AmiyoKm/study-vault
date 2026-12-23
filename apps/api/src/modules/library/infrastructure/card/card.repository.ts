import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  lte,
  ne,
  notInArray,
  type SQL,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";

import { CARD_SESSION_SIZE } from "#api/modules/library/domain/card/card.constants";
import type { ICard, ICardRepository } from "#api/modules/library/domain/card/card.interfaces";
import { cards } from "#api/modules/library/infrastructure/card/card.schema";
import { items } from "#api/modules/library/infrastructure/item/item.schema";
import { topics } from "#api/modules/library/infrastructure/topic/topic.schema";
import { db } from "#api/shared/db/db.client";

const cardTopic = sql<string>`coalesce(${items.topic}, ${cards.topic}, '')`;

const cardColumns = {
  id: cards.id,
  topic: cardTopic,
  icon: topics.icon,
  itemSlug: items.slug,
  itemTitle: items.title,
  prompt: cards.prompt,
  answer: cards.answer,
  trapDaysLeft: cards.trapDaysLeft,
};

function selectCards() {
  return db
    .select(cardColumns)
    .from(cards)
    .leftJoin(items, eq(items.id, cards.itemId))
    .leftJoin(topics, eq(topics.name, cardTopic));
}

function whereListed(isTrap: boolean | undefined): SQL | undefined {
  if (isTrap === undefined) {
    return undefined;
  }
  if (isTrap) {
    return gt(cards.trapDaysLeft, 0);
  }
  return eq(cards.trapDaysLeft, 0);
}

async function findById(id: number): Promise<ICard | null> {
  const [row] = await selectCards().where(eq(cards.id, id)).limit(1);
  return row ?? null;
}

export const cardRepository: ICardRepository = {
  findPage: async ({ page, pageSize, isTrap }) => {
    const isListed = whereListed(isTrap);
    const [rows, [totals]] = await db.batch([
      selectCards()
        .where(isListed)
        .orderBy(desc(cards.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ total: count() }).from(cards).where(isListed),
    ]);
    return { cards: rows, page, pageSize, total: totals?.total ?? 0 };
  },
  findDue: async (day) => {
    const isDue = lte(cards.dueDay, day);
    const sessionIds = db
      .select({ id: cards.id })
      .from(cards)
      .where(isDue)
      .orderBy(
        eq(cards.trapDaysLeft, 0),
        isNull(cards.reviewedDay),
        asc(cards.dueDay),
        sql`random()`,
      )
      .limit(CARD_SESSION_SIZE);
    const [rows, [totals]] = await db.batch([
      selectCards().where(inArray(cards.id, sessionIds)).orderBy(sql`random()`),
      db.select({ total: count() }).from(cards).where(isDue),
    ]);
    return { cards: rows, total: totals?.total ?? 0 };
  },
  findSchedule: async (id) => {
    const [row] = await db
      .select({
        dueDay: cards.dueDay,
        reviewedDay: cards.reviewedDay,
        stability: cards.stability,
        difficulty: cards.difficulty,
        trapDaysLeft: cards.trapDaysLeft,
      })
      .from(cards)
      .where(eq(cards.id, id))
      .limit(1);
    return row ?? null;
  },
  saveSchedule: async (id, day, schedule) => {
    const rows = await db
      .update(cards)
      .set(schedule)
      .where(and(eq(cards.id, id), lte(cards.dueDay, day)))
      .returning({ id: cards.id });
    return rows.length > 0;
  },
  create: async (input) => {
    const [created] = await db
      .insert(cards)
      .values(input)
      .onConflictDoNothing()
      .returning({ id: cards.id });
    if (!created) {
      return null;
    }
    return findById(created.id);
  },
  replaceAll: async (itemId, texts) => {
    const list = sql`json_each(${JSON.stringify(texts)})`;
    await db.batch([
      db
        .delete(cards)
        .where(
          and(
            eq(cards.itemId, itemId),
            notInArray(cards.prompt, sql`(select value ->> 'prompt' from ${list})`),
          ),
        ),
      db
        .insert(cards)
        .select(sql`
          select null, ${itemId}, null, value ->> 'prompt', value ->> 'answer',
            0, null, 0, 0, 0, unixepoch(), unixepoch()
          from ${list} where true`)
        .onConflictDoUpdate({
          target: [cards.itemId, cards.prompt],
          set: { answer: sql`excluded.answer`, updatedAt: sql`excluded.updated_at` },
          setWhere: ne(cards.answer, sql`excluded.answer`),
        }),
    ]);
  },
  update: async (id, { prompt, answer }) => {
    const twin = alias(cards, "twin");
    const hasTwin = sql`exists (
      select 1 from ${cards} ${twin}
      where ${twin.itemId} is ${cards.itemId} and ${twin.prompt} = ${prompt} and ${twin.id} <> ${id}
    )`;
    const [updated] = await db
      .update(cards)
      .set({ prompt, answer, updatedAt: sql`(unixepoch())` })
      .where(and(eq(cards.id, id), sql`not ${hasTwin}`))
      .returning({ id: cards.id });
    const card = await findById(id);
    if (!card) {
      return { status: "not-found" };
    }
    if (!updated) {
      return { status: "duplicate" };
    }
    return { status: "updated", card };
  },
  remove: async (id) => {
    const rows = await db.delete(cards).where(eq(cards.id, id)).returning({ id: cards.id });
    return rows.length > 0;
  },
};
