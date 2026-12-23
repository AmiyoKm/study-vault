import { createFileRoute } from "@tanstack/react-router";

import { toCardSearch } from "@/features/library/containers/review/CardsContainer/CardsContainer.helpers.ts";
import { CardsContainer } from "@/features/library/containers/review/CardsContainer/index.ts";

export const Route = createFileRoute("/cards")({
  validateSearch: toCardSearch,
  component: CardsContainer,
});
