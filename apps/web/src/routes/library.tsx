import { createFileRoute } from "@tanstack/react-router";

import { LibraryContainer } from "@/features/library/containers/list/LibraryContainer/index.ts";
import { toLibrarySearch } from "@/features/library/containers/list/LibraryContainer/LibraryContainer.helpers.ts";

export const Route = createFileRoute("/library")({
  validateSearch: toLibrarySearch,
  component: LibraryContainer,
});
