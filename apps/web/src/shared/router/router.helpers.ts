import { createRouter } from "@tanstack/react-router";

import { routeTree } from "@/routeTree.gen.ts";

export function createAppRouter() {
  return createRouter({ routeTree, defaultPreload: "intent", scrollRestoration: true });
}
