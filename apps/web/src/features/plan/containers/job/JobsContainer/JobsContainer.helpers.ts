import type { IJobFilters } from "@/api/jobs/jobs.interfaces.ts";
import type { TJobStatus } from "@/api/jobs/jobs.types.ts";
import { JOB_STATUS_OPTIONS } from "@/features/plan/components/job/JobCard/JobCard.constants.ts";
import { toPageSearch } from "@/shared/url-params/url-params.helpers.ts";

export function toJobSearch(search: Record<string, unknown>): IJobFilters {
  const option = JOB_STATUS_OPTIONS.find(({ value }) => value === search["status"]);
  return { status: option?.value, ...toPageSearch(search) };
}

export function toStatusLabel(status: TJobStatus | undefined): string {
  return JOB_STATUS_OPTIONS.find(({ value }) => value === status)?.label ?? "";
}

export function toStatus(label: string): TJobStatus | undefined {
  return JOB_STATUS_OPTIONS.find((option) => option.label === label)?.value;
}
