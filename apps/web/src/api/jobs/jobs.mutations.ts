import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { jobKeys } from "@/api/jobs/jobs.keys.ts";
import type { TJob, TJobStatus } from "@/api/jobs/jobs.types.ts";
import { taskKeys } from "@/api/tasks/tasks.keys.ts";

export function useChangeJob(id: TJob["id"]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: TJobStatus) => ensureDone(api.jobs({ id }).patch({ status })),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: jobKeys.lists }),
        queryClient.invalidateQueries({ queryKey: taskKeys.sent }),
      ]),
  });
}
