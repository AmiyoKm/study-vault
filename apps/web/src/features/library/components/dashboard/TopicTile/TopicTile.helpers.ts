import type { TTopicProgress } from "@/api/dashboard/dashboard.types.ts";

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
