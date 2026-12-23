import { createFileRoute } from "@tanstack/react-router";

import { CardsContainer } from "@/features/library/containers/review/CardsContainer/index.ts";
import { toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export const Route = createFileRoute("/cards")({
  validateSearch: toPageSearch,
  component: CardsContainer,
});
