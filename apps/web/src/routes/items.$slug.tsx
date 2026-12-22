import { createFileRoute } from "@tanstack/react-router";

import { ChapterContainer } from "@/features/library/containers/chapter/ChapterContainer/index.ts";
import { toVideoTarget } from "@/shared/video/video.helpers.ts";

export const Route = createFileRoute("/items/$slug")({
  validateSearch: toVideoTarget,
  component: ChapterContainer,
});
