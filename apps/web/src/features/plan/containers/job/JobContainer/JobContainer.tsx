import { useChangeJob } from "@/api/jobs/jobs.mutations.ts";
import { JobCard } from "@/features/plan/components/job/JobCard/index.ts";
import type { IJobContainerProps } from "@/features/plan/containers/job/JobContainer/JobContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function JobContainer({ job }: IJobContainerProps) {
  const { mutate, error, isPending } = useChangeJob(job.id);
  const submit = useSingleSubmit(mutate);
  return (
    <JobCard
      job={job}
      error={error && apiErrorMessage(error)}
      isSaving={isPending}
      onStatusChange={submit}
    />
  );
}
