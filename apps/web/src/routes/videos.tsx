import { createFileRoute } from "@tanstack/react-router";

import { VideosContainer } from "@/features/library/containers/video/VideosContainer/index.ts";
import { toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export const Route = createFileRoute("/videos")({
  validateSearch: toPageSearch,
  component: VideosContainer,
});
