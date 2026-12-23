import { describe, expect, test } from "bun:test";

import { ignoreAnswered, toCardQuery } from "@/api/cards/cards.helpers.ts";
import { toTrapNote } from "@/features/library/components/review/CardTile/CardTile.helpers.ts";
import { toReviewSteps } from "@/features/library/components/review/ReviewSteps/ReviewSteps.helpers.ts";
import { toReviewLabel } from "@/features/library/containers/dashboard/DashboardContainer/DashboardContainer.helpers.ts";
import { toCardSearch } from "@/features/library/containers/review/CardsContainer/CardsContainer.helpers.ts";
import { ApiError } from "@/shared/http/http.helpers.ts";

describe("ignoreAnswered", () => {
  test("continues when the card is deleted or already answered", () => {
    expect(ignoreAnswered(new ApiError({ status: 404, value: null }))).toBeUndefined();
    expect(ignoreAnswered(new ApiError({ status: 409, value: null }))).toBeUndefined();
  });

  test("keeps every other failure", () => {
    const failure = new ApiError({ status: 500, value: null });
    expect(() => ignoreAnswered(failure)).toThrow(failure);
  });
});

test("marks the answered cards as completed", () => {
  expect(toReviewSteps({ cardCount: 3, answeredCount: 1 })).toEqual([
    { number: 1, isCompleted: true },
    { number: 2, isCompleted: false },
    { number: 3, isCompleted: false },
  ]);
});

test("the review button shows the cards of the next session", () => {
  expect(toReviewLabel(3)).toBe("Review 3");
  expect(toReviewLabel(48)).toBe("Review 10");
});

test("shows the days that a trap still needs", () => {
  expect(toTrapNote(3)).toBe("Trap · 3 days left");
  expect(toTrapNote(1)).toBe("Trap · 1 day left");
});

test("reads the trap filter and drops unknown values", () => {
  expect(toCardSearch({ isTrap: true, page: 2 })).toEqual({ isTrap: true, page: 2 });
  expect(toCardQuery({ isTrap: true, page: 2 })).toEqual({ isTrap: true, page: 2, pageSize: 50 });
  expect(toCardQuery({})).toEqual({ page: 1, pageSize: 50 });
  expect(toCardSearch({ isTrap: "yes" })).toEqual({ isTrap: undefined, page: undefined });
});
