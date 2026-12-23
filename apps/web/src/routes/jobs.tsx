import { createFileRoute } from "@tanstack/react-router";

import { JobsContainer } from "@/features/plan/containers/job/JobsContainer/index.ts";
import { toJobSearch } from "@/features/plan/containers/job/JobsContainer/JobsContainer.helpers.ts";

export const Route = createFileRoute("/jobs")({
  validateSearch: toJobSearch,
  component: JobsContainer,
});
