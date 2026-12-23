import { beforeEach, describe, expect, test } from "bun:test";

import {
  answerCard,
  client,
  createCard,
  resetLibrary,
  saveChapterCards,
  uploadChapter,
} from "#api-tests/library/library.fixtures";

const { api } = client;
const slug = "queues";

async function listCards() {
  const { data } = await api.cards.get({ query: { page: 1, pageSize: 50 } });
  return data?.cards ?? [];
}

async function findCardId(prompt: string): Promise<number> {
  const cards = await listCards();
  return cards.find((card) => card.prompt === prompt)?.id ?? 0;
}

describe("/api/items/:slug/cards", () => {
  beforeEach(async () => {
    await resetLibrary();
    await uploadChapter({ topic: "Queues" });
  });

  test("gives each card the topic, the icon and the link of its chapter", async () => {
    await api.topics.patch({ name: "Queues", icon: "kafka" });

    expect((await saveChapterCards(slug, { Q1: "A1", " Q2 ": " A2 " })).status).toBe(204);

    const chapter = { topic: "Queues", icon: "kafka", itemSlug: slug, itemTitle: "Queues" };
    const { data } = await api.cards.due.get();
    expect(data?.total).toBe(2);
    expect(data?.cards).toContainEqual(expect.objectContaining({ ...chapter, prompt: "Q1" }));
    expect(data?.cards).toContainEqual(
      expect.objectContaining({ ...chapter, prompt: "Q2", answer: "A2" }),
    );
  });

  test("keeps the schedule of a card that stays and removes a card that is gone", async () => {
    await saveChapterCards(slug, { stays: "old", gone: "A" });
    const id = await findCardId("stays");
    await answerCard(id, true, false);

    await saveChapterCards(slug, { stays: "new", added: "A" });

    const cards = await listCards();
    expect(cards).toHaveLength(2);
    expect(cards).toContainEqual(expect.objectContaining({ id, answer: "new", trapDaysLeft: 3 }));
    expect((await api.cards.due.get()).data?.cards).toMatchObject([{ prompt: "added" }]);
  });

  test("changes only the cards of its own chapter", async () => {
    await uploadChapter({ name: "indexes.html", topic: "SQL", body: "" });
    await createCard("Q1");
    await saveChapterCards("indexes", { Q1: "A" });

    await saveChapterCards(slug, { Q1: "A", Q2: "A" });
    await saveChapterCards(slug, { Q2: "A" });

    const cards = await listCards();
    expect(cards.map(({ itemSlug, prompt }) => ({ itemSlug, prompt }))).toEqual([
      { itemSlug: slug, prompt: "Q2" },
      { itemSlug: "indexes", prompt: "Q1" },
      { itemSlug: null, prompt: "Q1" },
    ]);
  });

  test("refuses an edit that repeats a question of the same chapter", async () => {
    await createCard("loose");
    await saveChapterCards(slug, { Q1: "A", Q2: "A" });
    const id = await findCardId("Q2");

    expect((await api.cards({ id }).patch({ prompt: "Q1", answer: "A" })).status).toBe(409);
    expect((await api.cards({ id }).patch({ prompt: "loose", answer: "A" })).status).toBe(200);
  });

  test("keeps the cards when the chapter is uploaded again and deletes them with it", async () => {
    await saveChapterCards(slug, { Q1: "A" });

    await uploadChapter({ topic: "Kafka" });
    expect(await listCards()).toMatchObject([{ prompt: "Q1", topic: "Kafka" }]);

    await api.items({ slug }).delete();
    expect(await listCards()).toEqual([]);
  });

  test("refuses two cards with the same question", async () => {
    expect((await saveChapterCards(slug, { Q1: "A", " Q1 ": "B" })).status).toBe(409);
    expect(await listCards()).toEqual([]);
  });

  test("returns 404 for a chapter that does not exist", async () => {
    expect((await saveChapterCards("missing", { Q1: "A" })).status).toBe(404);
  });

  test("refuses an empty list, too many cards and an empty answer", async () => {
    const tooMany = Object.fromEntries(
      Array.from({ length: 21 }, (_, index) => [`Q${index}`, "A"]),
    );
    const responses = [
      await saveChapterCards(slug, {}),
      await saveChapterCards(slug, tooMany),
      await saveChapterCards(slug, { Q1: " " }),
    ];
    expect(responses.map((response) => response.status)).toEqual([422, 422, 422]);
  });
});
