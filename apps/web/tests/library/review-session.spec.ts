import { describe, expect, test } from "bun:test";

import { ignoreAnswered } from "@/api/cards/cards.helpers.ts";
import { toReviewSteps } from "@/features/library/components/review/ReviewSteps/ReviewSteps.helpers.ts";
import { toReviewLabel } from "@/features/library/containers/dashboard/DashboardContainer/DashboardContainer.helpers.ts";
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
