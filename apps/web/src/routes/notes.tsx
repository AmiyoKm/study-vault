import { createFileRoute } from "@tanstack/react-router";

import { NotesPageContainer } from "@/features/library/containers/annotation/NotesPageContainer/index.ts";

export const Route = createFileRoute("/notes")({
  component: NotesPageContainer,
});
