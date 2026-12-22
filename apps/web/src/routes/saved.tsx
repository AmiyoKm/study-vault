import { createFileRoute } from "@tanstack/react-router";

import { SavedContainer } from "@/features/library/containers/list/SavedContainer/index.ts";
import { toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export const Route = createFileRoute("/saved")({
  validateSearch: toPageSearch,
  component: SavedContainer,
});
