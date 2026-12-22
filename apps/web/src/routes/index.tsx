import { createFileRoute } from "@tanstack/react-router";

import { LibraryContainer } from "@/features/library/containers/LibraryContainer/index.ts";

export const Route = createFileRoute("/")({
  component: LibraryContainer,
});
