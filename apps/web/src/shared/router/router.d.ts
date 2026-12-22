import type { TAppRouter } from "@/shared/router/router.types.ts";

declare module "@tanstack/react-router" {
  interface Register {
    router: TAppRouter;
  }
}
