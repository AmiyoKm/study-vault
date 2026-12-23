import { beforeEach, describe, expect, test } from "bun:test";

import {
  answerCard,
  client,
  createCard,
  resetLibrary,
  setDaysSinceReview,
} from "#api-tests/library/library.fixtures";

const { api } = client;

async function listDuePrompts(): Promise<string[]> {
  const { data } = await api.cards.due.get();
  return data?.cards.map((card) => card.prompt) ?? [];
}

async function listTraps() {
  const { data } = await api.cards.get({ query: { page: 1, pageSize: 50, isTrap: true } });
  return data;
}

describe("/api/cards", () => {
  beforeEach(resetLibrary);

  test("creates a card that is due at once", async () => {
    const created = await api.cards.post({
      topic: "Postgres",
      prompt: "What does a covering index skip?",
      answer: "The table read.",
    });

    expect(created.status).toBe(200);
    expect(created.data).toMatchObject({
      topic: "Postgres",
      icon: null,
      itemSlug: null,
      itemTitle: null,
      prompt: "What does a covering index skip?",
      answer: "The table read.",
    });
    const due = await api.cards.due.get();
    expect(due.data).toMatchObject({
      cards: [{ prompt: "What does a covering index skip?" }],
      total: 1,
    });
  });

  test("hides an answered card until it is due and refuses a second answer", async () => {
    const id = await createCard("Q1");

    expect((await answerCard(id, true, true)).status).toBe(204);
    expect((await api.cards.due.get()).data).toEqual({ cards: [], total: 0 });

    const again = await answerCard(id, true, false);
    expect(again.status).toBe(409);
    expect(again.error?.value).toEqual({ message: "This card is not due" });
  });

  test("brings back a right and sure answer after two days, the others on the next day", async () => {
    const mastered = await createCard("right and sure");
    const lucky = await createCard("right and not sure");
    const missed = await createCard("wrong and not sure");
    await Promise.all([
      answerCard(mastered, true, true),
      answerCard(lucky, false, true),
      answerCard(missed, false, false),
    ]);

    await setDaysSinceReview(mastered, 1);
    await setDaysSinceReview(lucky, 1);
    await setDaysSinceReview(missed, 1);
    expect(new Set(await listDuePrompts())).toEqual(
      new Set(["right and not sure", "wrong and not sure"]),
    );

    await setDaysSinceReview(mastered, 1);
    expect(await listDuePrompts()).toContain("right and sure");
  });

  test("never keeps a card away for more than 14 days", async () => {
    const id = await createCard("Q1");
    await answerCard(id, true, true);
    for (const _ of [1, 2, 3, 4]) {
      await setDaysSinceReview(id, 14);
      expect((await answerCard(id, true, true)).status).toBe(204);
    }

    await setDaysSinceReview(id, 13);
    expect(await listDuePrompts()).toEqual([]);
    await setDaysSinceReview(id, 1);
    expect(await listDuePrompts()).toEqual(["Q1"]);
  });

  test("puts late cards before new cards and gives ten in one session", async () => {
    const [first = 0, second = 0] = await Array.fromAsync(
      Array.from({ length: 12 }, (_, index) => index + 1),
      (number) => createCard(`Q${number}`),
    );
    await answerCard(first, false, false);
    await answerCard(second, false, false);
    await setDaysSinceReview(first, 2);
    await setDaysSinceReview(second, 5);

    const prompts = await listDuePrompts();
    expect(prompts).toHaveLength(10);
    expect(prompts).toEqual(expect.arrayContaining(["Q1", "Q2"]));
    expect((await api.cards.due.get()).data?.total).toBe(12);
  });

  test("leaves the least late card for the next session", async () => {
    const ids = await Array.fromAsync(
      Array.from({ length: 11 }, (_, index) => index + 1),
      (number) => createCard(`Q${number}`),
    );
    await Promise.all(ids.map((id) => answerCard(id, false, false)));
    const [leastLate = 0, ...others] = ids;
    await setDaysSinceReview(leastLate, 1);
    await Promise.all(others.map((id) => setDaysSinceReview(id, 2)));

    expect(await listDuePrompts()).not.toContain("Q1");
  });

  test("lists the traps or the other cards", async () => {
    const trap = await createCard("trap");
    await createCard("other");
    await answerCard(trap, true, false);

    const others = await api.cards.get({ query: { page: 1, pageSize: 50, isTrap: false } });
    expect(await listTraps()).toMatchObject({ cards: [{ prompt: "trap" }], total: 1 });
    expect(others.data).toMatchObject({ cards: [{ prompt: "other" }], total: 1 });
  });

  test("mixes the new cards in each session", async () => {
    for (const number of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      await createCard(`Q${number}`);
    }

    const first = await listDuePrompts();
    const second = await listDuePrompts();
    expect(second).not.toEqual(first);
    expect(new Set(second)).toEqual(new Set(first));
  });

  test("brings a trap back each day until it is right on three days", async () => {
    const id = await createCard("Q1");
    await answerCard(id, true, false);
    expect((await listTraps())?.cards).toMatchObject([{ prompt: "Q1", trapDaysLeft: 3 }]);

    for (const daysLeft of [2, 1]) {
      await setDaysSinceReview(id, 1);
      expect(await listDuePrompts()).toEqual(["Q1"]);
      await answerCard(id, true, true);
      expect((await listTraps())?.cards).toMatchObject([{ trapDaysLeft: daysLeft }]);
    }

    await setDaysSinceReview(id, 1);
    await answerCard(id, true, true);
    expect(await listTraps()).toMatchObject({ cards: [], total: 0 });
    await setDaysSinceReview(id, 1);
    expect(await listDuePrompts()).toEqual([]);
  });

  test("starts the trap again only after a wrong and sure answer", async () => {
    const id = await createCard("Q1");
    await answerCard(id, true, false);
    await setDaysSinceReview(id, 1);
    await answerCard(id, false, true);

    await setDaysSinceReview(id, 1);
    await answerCard(id, false, false);
    expect((await listTraps())?.cards).toMatchObject([{ trapDaysLeft: 2 }]);

    await setDaysSinceReview(id, 1);
    await answerCard(id, true, false);
    expect((await listTraps())?.cards).toMatchObject([{ trapDaysLeft: 3 }]);
  });

  test("gives the traps a place in the session before older late cards", async () => {
    const trap = await createCard("trap");
    const late = await Array.fromAsync(
      Array.from({ length: 10 }, (_, index) => index),
      (number) => createCard(`late ${number}`),
    );
    await answerCard(trap, true, false);
    await Promise.all(late.map((id) => answerCard(id, false, false)));
    await Promise.all(late.map((id) => setDaysSinceReview(id, 9)));
    await setDaysSinceReview(trap, 1);

    expect(await listDuePrompts()).toContain("trap");
  });

  test("lists, edits and deletes cards", async () => {
    await createCard("Q1");
    const id = await createCard("Q2");

    const page = await api.cards.get({ query: { page: 1, pageSize: 1 } });
    expect(page.data).toMatchObject({
      cards: [{ id, prompt: "Q2" }],
      page: 1,
      pageSize: 1,
      total: 2,
    });

    const updated = await api.cards({ id }).patch({ prompt: "Q3", answer: "One\ntwo" });
    expect(updated.data).toMatchObject({ id, prompt: "Q3", answer: "One\ntwo", topic: "SQL" });

    expect((await api.cards({ id }).delete()).status).toBe(204);
    expect(await listDuePrompts()).toEqual(["Q1"]);
  });

  test("keeps the schedule of an edited card", async () => {
    const id = await createCard("Q1");
    await answerCard(id, true, true);
    await api.cards({ id }).patch({ prompt: "Q1", answer: "Better answer" });
    expect(await listDuePrompts()).toEqual([]);
  });

  test("refuses a question that exists", async () => {
    await createCard("Q1");
    const id = await createCard("Q2");

    const created = await api.cards.post({ topic: "SQL", prompt: "Q1", answer: "A" });
    expect(created.status).toBe(409);
    expect(created.error?.value).toEqual({ message: "A card with this question exists" });
    expect((await api.cards({ id }).patch({ prompt: "Q1", answer: "A" })).status).toBe(409);
  });

  test("ignores spaces around the text", async () => {
    await createCard("Q1");
    const other = await createCard("Q2");

    const created = await api.cards.post({ topic: " SQL ", prompt: " Q1 ", answer: "A" });
    const updated = await api.cards({ id: other }).patch({ prompt: " Q3 ", answer: " A3 " });

    expect(created.status).toBe(409);
    expect(updated.data).toMatchObject({ prompt: "Q3", answer: "A3" });
  });

  test("returns 404 for a card that does not exist", async () => {
    const id = 999_999;
    const responses = [
      await answerCard(id, true, true),
      await api.cards({ id }).patch({ prompt: "Q", answer: "A" }),
      await api.cards({ id }).delete(),
    ];
    expect(responses.map((response) => response.status)).toEqual([404, 404, 404]);
  });

  test.each([
    { topic: "SQL", prompt: " ", answer: "A" },
    { topic: "SQL", prompt: "Q", answer: "\n" },
    { topic: "", prompt: "Q", answer: "A" },
    { topic: "SQL", prompt: "Q".repeat(501), answer: "A" },
    { topic: "SQL", prompt: "Q", answer: "A".repeat(2001) },
  ])("refuses an invalid card", async (card) => {
    expect((await api.cards.post(card)).status).toBe(422);
  });
});
