import type { IJobFilters } from "@/api/jobs/jobs.interfaces.ts";

export const jobKeys = {
  lists: ["jobs", "list"],
  list: (filters: IJobFilters) => ["jobs", "list", filters],
} as const;
