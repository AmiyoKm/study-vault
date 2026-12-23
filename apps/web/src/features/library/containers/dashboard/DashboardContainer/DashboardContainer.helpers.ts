import { CARD_SESSION_SIZE } from "@/api/cards/cards.constants.ts";
import type { TDashboard, TDashboardItem } from "@/api/dashboard/dashboard.types.ts";
import { formatAge } from "@/shared/date/date.helpers.ts";

export function toOpenedNote({ lastOpenedAt }: TDashboardItem): string {
  return formatAge(lastOpenedAt ?? 0);
}

export function toAddedNote({ createdAt }: TDashboardItem): string {
  return formatAge(createdAt);
}

export function toReviewLabel(dueCardCount: number): string {
  return `Review ${Math.min(dueCardCount, CARD_SESSION_SIZE)}`;
}

export function findNewItems({ newItems, nextItems }: TDashboard): TDashboardItem[] {
  return newItems.filter(
    ({ slug, lastOpenedAt }) =>
      lastOpenedAt === null && nextItems.every((item) => item.slug !== slug),
  );
}
