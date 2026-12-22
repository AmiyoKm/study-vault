import { createRootRoute } from "@tanstack/react-router";

import { NotFoundContainer } from "@/features/library/containers/chapter/NotFoundContainer/index.ts";

export const Route = createRootRoute({ notFoundComponent: NotFoundContainer });
