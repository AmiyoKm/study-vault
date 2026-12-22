import { createRootRoute } from "@tanstack/react-router";

import { NotFoundContainer } from "@/features/library/containers/NotFoundContainer/index.ts";

export const Route = createRootRoute({ notFoundComponent: NotFoundContainer });
