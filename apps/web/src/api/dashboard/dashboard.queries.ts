import { useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { dashboardKeys } from "@/api/dashboard/dashboard.keys.ts";

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: ({ signal }) => ensureOk(api.dashboard.get({ fetch: { signal } })),
  });
}
