import { linkOptions } from "@tanstack/react-router";

import type { TTopicProgress } from "@/api/dashboard/dashboard.types.ts";
import { FULL_PERCENT } from "@/shared/percent/percent.constants.ts";

function toStepStatus({
  index,
  completedItemCount,
  openedItemCount,
}: {
  index: number;
  completedItemCount: number;
  openedItemCount: number;
}) {
  if (index < completedItemCount) {
    return "completed";
  }
  if (index < openedItemCount) {
    return "opened";
  }
  return "unopened";
}

export function toSteps({ itemCount, openedItemCount, completedItemCount }: TTopicProgress) {
  return Array.from({ length: itemCount }, (_, index) => ({
    number: index + 1,
    status: toStepStatus({ index, completedItemCount, openedItemCount }),
  }));
}

export function toMasteryPercent({
  cardCount,
  masteredCardCount,
}: Pick<TTopicProgress, "cardCount" | "masteredCardCount">): number {
  return Math.floor((masteredCardCount / cardCount) * FULL_PERCENT);
}

export function toTopicLink({ topic, itemCount }: TTopicProgress) {
  if (itemCount === 0) {
    return linkOptions({ to: "/cards" });
  }
  return linkOptions({ to: "/library", search: { topic } });
}
