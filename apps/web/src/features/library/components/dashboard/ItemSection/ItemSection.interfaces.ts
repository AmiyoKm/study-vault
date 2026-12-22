import type { TDashboardItem } from "@/api/dashboard/dashboard.types.ts";

export interface IItemSectionProps {
  title: string;
  items: TDashboardItem[];
  toNote: (item: TDashboardItem) => string;
}
