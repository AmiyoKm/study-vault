import type { TJobStatus } from "@/api/jobs/jobs.types.ts";

export interface IJobFilters {
  status?: TJobStatus | undefined;
  page?: number | undefined;
}
