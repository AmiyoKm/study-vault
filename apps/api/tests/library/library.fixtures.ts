import { treaty } from "@elysia/eden";

import type { TApp } from "#api/app.types";
import { CHAPTER_BODY } from "#api-tests/library/library.constants";
import type { IChapterInput } from "#api-tests/library/library.interfaces";
import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchWorker, testDatabase } from "#api-tests/setup/setup.fixtures";

const token = await createToken();

export const client = treaty<TApp>(TEST_ORIGIN, {
  parseDate: false,
  headers: { "Cf-Access-Jwt-Assertion": token },
  fetcher: fetchWorker,
});

export async function resetLibrary(): Promise<void> {
  const { data } = await client.api.items.get({ query: { page: 1, pageSize: 100 } });
  const slugs = data?.items.map((item) => item.slug) ?? [];
  await Promise.all(slugs.map((slug) => client.api.items({ slug }).delete()));
  await testDatabase.batch([
    testDatabase.prepare("delete from topics"),
    testDatabase.prepare("delete from cards"),
  ]);
}

export async function insertItems(count: number): Promise<void> {
  const numbers = Array.from({ length: count }, (_, index) => index + 1);
  await Array.fromAsync(numbers, (number) =>
    uploadChapter({
      name: `chapter-${number}.html`,
      title: `Chapter ${number}`,
      topic: "SQL",
      body: "",
    }),
  );
}

export function uploadChapter({
  name = "queues.html",
  title = "Queues",
  topic = "Queues",
  labels,
  body = CHAPTER_BODY,
}: IChapterInput = {}) {
  return client.api.items.post({
    html: new File([`<html><head></head><body>${body}</body></html>`], name),
    title,
    topic,
    ...(labels && { labels }),
  });
}

export function uploadFile(slug: string, name: string, content: string | Uint8Array<ArrayBuffer>) {
  const body = new Blob([content]);
  return client.api
    .items({ slug })
    .files({ name })
    .put(undefined, {
      headers: { "content-length": body.size },
      fetch: { body },
    });
}

export async function setDaysSinceVisit(slug: string, days: number): Promise<void> {
  await client.api.items({ slug }).visit.put();
  await testDatabase
    .prepare("update items set last_opened_at = last_opened_at - ? * 86400 where slug = ?")
    .bind(days, slug)
    .run();
}

export async function createCard(prompt: string, topic = "SQL"): Promise<number> {
  const { data } = await client.api.cards.post({ topic, prompt, answer: `Answer of ${prompt}` });
  return data?.id ?? 0;
}

export function saveChapterCards(slug: string, answers: Record<string, string>) {
  const cards = Object.entries(answers).map(([prompt, answer]) => ({ prompt, answer }));
  return client.api.items({ slug }).cards.put({ cards });
}

export function answerCard(id: number, isSure: boolean, isCorrect: boolean) {
  return client.api.cards({ id }).answer.put({ isSure, isCorrect });
}

export async function setDaysSinceReview(id: number, days: number): Promise<void> {
  await testDatabase
    .prepare(
      "update cards set reviewed_day = reviewed_day - ?1, due_day = due_day - ?1 where id = ?2",
    )
    .bind(days, id)
    .run();
}
