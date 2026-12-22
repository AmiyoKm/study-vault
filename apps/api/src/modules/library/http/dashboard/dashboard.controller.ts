import { Elysia } from "elysia";

import type { ILibrary } from "#api/modules/library/domain/library/library.interfaces";
import { dashboardResponse } from "#api/modules/library/http/dashboard/dashboard.model";
import { errorBody } from "#api/shared/http/http.model";
import { ROUTES } from "#api/shared/routes/routes.constants";

export function createDashboardController({ dashboard }: Pick<ILibrary, "dashboard">) {
  return new Elysia({ name: "library.dashboard" }).get(ROUTES.DASHBOARD, () => dashboard.find(), {
    response: { 200: dashboardResponse, 500: errorBody },
  });
}
