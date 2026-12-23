import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { JOB_PAGE_SIZE } from "@/api/jobs/jobs.constants.ts";
import type { IJobFilters } from "@/api/jobs/jobs.interfaces.ts";
import { jobKeys } from "@/api/jobs/jobs.keys.ts";

export function useJobs({ status, page = 1 }: IJobFilters) {
  return useQuery({
    queryKey: jobKeys.list({ status, page }),
    queryFn: ({ signal }) =>
      ensureOk(
        api.jobs.get({
          query: { page, pageSize: JOB_PAGE_SIZE, ...(status && { status }) },
          fetch: { signal },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}
