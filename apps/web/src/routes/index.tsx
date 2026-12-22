import { createFileRoute } from "@tanstack/react-router";

import { LibraryContainer } from "@/features/library/containers/LibraryContainer/index.ts";
import { toLibrarySearch } from "@/features/library/containers/LibraryContainer/LibraryContainer.helpers.ts";

export const Route = createFileRoute("/")({
  validateSearch: toLibrarySearch,
  component: LibraryContainer,
});
