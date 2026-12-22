import { createRootRoute } from "@tanstack/react-router";

import { NotFoundContainer } from "@/features/library/containers/chapter/NotFoundContainer/index.ts";
import { ShellContainer } from "@/features/navigation/containers/sidebar/ShellContainer/index.ts";

export const Route = createRootRoute({
  component: ShellContainer,
  notFoundComponent: NotFoundContainer,
});
