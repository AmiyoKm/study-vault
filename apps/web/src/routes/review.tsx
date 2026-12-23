import { createFileRoute } from "@tanstack/react-router";

import { ReviewContainer } from "@/features/library/containers/review/ReviewContainer/index.ts";

export const Route = createFileRoute("/review")({
  component: ReviewContainer,
});
