import { createFileRoute } from "@tanstack/react-router";

import { DashboardContainer } from "@/features/library/containers/dashboard/DashboardContainer/index.ts";

export const Route = createFileRoute("/")({ component: DashboardContainer });
