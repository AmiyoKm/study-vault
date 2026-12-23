import type { TJob, TJobStatus } from "@/api/jobs/jobs.types.ts";

export interface IJobCardProps {
  job: TJob;
  error: string | null;
  isSaving: boolean;
  onStatusChange: (status: TJobStatus) => void;
}
