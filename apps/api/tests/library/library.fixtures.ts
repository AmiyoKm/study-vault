import { treaty } from "@elysia/eden";

import type { TApp } from "#api/app.types";
import { CHAPTER_BODY } from "#api-tests/library/library.constants";
import type { IChapterInput } from "#api-tests/library/library.interfaces";
import { TEST_ORIGIN } from "#api-tests/setup/setup.constants";
import { createToken, fetchWorker } from "#api-tests/setup/setup.fixtures";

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
}

export async function insertItems(count: number): Promise<void> {
  const days = Array.from({ length: count }, (_, index) => index + 1);
  await Array.fromAsync(days, (day) =>
    uploadChapter({
      name: `chapter-${day}.html`,
      title: `Chapter ${day}`,
      topic: "SQL",
      day,
      body: "",
    }),
  );
}

export function uploadChapter({
  name = "queues.html",
  title = "Queues",
  topic = "Queues",
  day,
  labels,
  body = CHAPTER_BODY,
}: IChapterInput = {}) {
  return client.api.items.post({
    html: new File([`<html><head></head><body>${body}</body></html>`], name),
    title,
    topic,
    ...(day !== undefined && { day }),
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
