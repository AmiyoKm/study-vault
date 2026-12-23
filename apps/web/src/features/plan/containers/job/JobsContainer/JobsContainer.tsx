import { useNavigate, useSearch } from "@tanstack/react-router";

import { useJobs } from "@/api/jobs/jobs.queries.ts";
import { ListEmpty } from "@/components/feedback/ListEmpty/index.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { FilterSelect } from "@/components/form/FilterSelect/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { PageControls } from "@/components/layout/PageControls/index.ts";
import { JOB_STATUS_OPTIONS } from "@/features/plan/components/job/JobCard/JobCard.constants.ts";
import { JobContainer } from "@/features/plan/containers/job/JobContainer/index.ts";
import {
  toStatus,
  toStatusLabel,
} from "@/features/plan/containers/job/JobsContainer/JobsContainer.helpers.ts";

export function JobsContainer() {
  const filters = useSearch({ from: "/jobs" });
  const navigate = useNavigate({ from: "/jobs" });
  const query = useJobs(filters);
  return (
    <AppPage title="Jobs">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          label="Status"
          allLabel="All jobs"
          value={toStatusLabel(filters.status)}
          options={JOB_STATUS_OPTIONS.map(({ label }) => label)}
          onChange={(label) => void navigate({ search: { status: toStatus(label) } })}
        />
      </div>
      <QueryState query={query} errorTitle="Could not load the jobs">
        {({ jobs, ...pages }) => {
          if (pages.total === 0 && filters.status) {
            return (
              <ListEmpty title="No matching jobs" onClear={() => void navigate({ search: {} })} />
            );
          }
          if (pages.total === 0) {
            return <ListEmpty title="No jobs yet" />;
          }
          return (
            <>
              <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                {jobs.map((job) => (
                  <JobContainer key={job.id} job={job} />
                ))}
              </div>
              <PageControls
                {...pages}
                isPlaceholderData={query.isPlaceholderData}
                onPageChange={(next, replace = false) =>
                  void navigate({ search: { ...filters, page: next }, replace })
                }
              />
            </>
          );
        }}
      </QueryState>
    </AppPage>
  );
}
