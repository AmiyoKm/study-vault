import type { api } from "@/api/client/index.ts";

export type TDashboard = NonNullable<Awaited<ReturnType<typeof api.dashboard.get>>["data"]>;

export type TDashboardItem = TDashboard["recentItems"][number];

export type TTopicProgress = TDashboard["topics"][number];
