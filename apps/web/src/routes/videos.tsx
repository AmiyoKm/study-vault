import { createFileRoute } from "@tanstack/react-router";

import { VideosContainer } from "@/features/library/containers/video/VideosContainer/index.ts";
import { toVideoSearch } from "@/features/library/containers/video/VideosContainer/VideosContainer.helpers.ts";

export const Route = createFileRoute("/videos")({
  validateSearch: toVideoSearch,
  component: VideosContainer,
});
