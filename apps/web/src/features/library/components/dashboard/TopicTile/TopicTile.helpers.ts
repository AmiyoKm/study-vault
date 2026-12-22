import type { TTopicProgress } from "@/api/dashboard/dashboard.types.ts";

export function toSteps({ itemCount, openedItemCount }: TTopicProgress) {
  return Array.from({ length: itemCount }, (_, index) => ({
    number: index + 1,
    isOpened: index < openedItemCount,
  }));
}
