import type { TDashboard, TDashboardItem } from "@/api/dashboard/dashboard.types.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";

export function toOpenedNote({ lastOpenedAt }: TDashboardItem): string {
  return formatAge(lastOpenedAt ?? 0);
}

export function toAddedNote({ createdAt }: TDashboardItem): string {
  return formatAge(createdAt);
}

export function findNewItems({ newItems, nextItems }: TDashboard): TDashboardItem[] {
  return newItems.filter(
    ({ slug, lastOpenedAt }) =>
      lastOpenedAt === null && nextItems.every((item) => item.slug !== slug),
  );
}
