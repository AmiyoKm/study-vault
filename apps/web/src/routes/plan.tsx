import { createFileRoute } from "@tanstack/react-router";

import { PlanContainer } from "@/features/plan/containers/block/PlanContainer/index.ts";

export const Route = createFileRoute("/plan")({ component: PlanContainer });
