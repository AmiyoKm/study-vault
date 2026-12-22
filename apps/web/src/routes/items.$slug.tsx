import { createFileRoute } from "@tanstack/react-router";

import { toChapterSearch } from "@/features/library/containers/ChapterContainer/ChapterContainer.helpers.ts";
import { ChapterContainer } from "@/features/library/containers/ChapterContainer/index.ts";

export const Route = createFileRoute("/items/$slug")({
  validateSearch: toChapterSearch,
  component: ChapterContainer,
});
