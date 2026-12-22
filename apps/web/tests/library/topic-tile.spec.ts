import { describe, expect, test } from "bun:test";

import { toSteps } from "@/features/library/components/dashboard/TopicTile/TopicTile.helpers.ts";

describe("toSteps", () => {
  test("maps completed, opened, and unopened counts to ordered step statuses", () => {
    expect(
      toSteps({
        topic: "Backend",
        icon: null,
        itemCount: 4,
        openedItemCount: 3,
        completedItemCount: 1,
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
      }),
    ).toEqual([]);
  });
});
