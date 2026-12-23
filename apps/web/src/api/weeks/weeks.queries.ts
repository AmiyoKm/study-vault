import { useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { weekKeys } from "@/api/weeks/weeks.keys.ts";

export function useCurrentWeek() {
  return useQuery({
    queryKey: weekKeys.current,
    queryFn: ({ signal }) => ensureOk(api.weeks.current.get({ fetch: { signal } })),
  });
}
