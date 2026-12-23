import type { IReviewProgress } from "@/features/library/components/review/ReviewSteps/ReviewSteps.interfaces.ts";

export function toReviewSteps({ cardCount, answeredCount }: IReviewProgress) {
  return Array.from({ length: cardCount }, (_, index) => ({
    number: index + 1,
    isCompleted: index < answeredCount,
  }));
}
