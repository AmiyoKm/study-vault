import { describe, expect, test } from "bun:test";

import {
  toMasteryPercent,
  toSteps,
  toTopicLink,
} from "@/features/library/components/dashboard/TopicTile/TopicTile.helpers.ts";

describe("toSteps", () => {
  test("maps completed, opened, and unopened counts to ordered step statuses", () => {
    expect(
      toSteps({
        topic: "Backend",
        icon: null,
        itemCount: 4,
        openedItemCount: 3,
        completedItemCount: 1,
        cardCount: 0,
        masteredCardCount: 0,
      }),
    ).toEqual([
      { number: 1, status: "completed" },
      { number: 2, status: "opened" },
      { number: 3, status: "opened" },
      { number: 4, status: "unopened" },
    ]);
  });

  test("returns an empty array when a topic has no items", () => {
    expect(
      toSteps({
        topic: "Empty",
        icon: null,
        itemCount: 0,
        openedItemCount: 0,
        completedItemCount: 0,
        cardCount: 0,
        masteredCardCount: 0,
      }),
    ).toEqual([]);
  });
});

describe("toMasteryPercent", () => {
  test.each([
    [0, 8, 0],
    [3, 8, 37],
    [199, 200, 99],
    [8, 8, 100],
  ])("shows %i mastered of %i cards as %i percent", (masteredCardCount, cardCount, percent) => {
    expect(toMasteryPercent({ cardCount, masteredCardCount })).toBe(percent);
  });
});

describe("toTopicLink", () => {
  const cardsOnly = {
    topic: "Algorithms",
    icon: null,
    itemCount: 0,
    openedItemCount: 0,
    completedItemCount: 0,
    cardCount: 6,
    masteredCardCount: 0,
  };

  test("opens the chapters of a topic", () => {
    expect(toTopicLink({ ...cardsOnly, itemCount: 2 })).toEqual({
      to: "/library",
      search: { topic: "Algorithms" },
    });
  });

  test("opens the cards when a topic has no chapters", () => {
    expect(toTopicLink(cardsOnly)).toEqual({ to: "/cards" });
  });
});
