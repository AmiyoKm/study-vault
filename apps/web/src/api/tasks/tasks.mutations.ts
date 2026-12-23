import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ensureDone } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { jobKeys } from "@/api/jobs/jobs.keys.ts";
import { taskKeys } from "@/api/tasks/tasks.keys.ts";
import type { TTask, TTaskAnswer } from "@/api/tasks/tasks.types.ts";

export function useAnswerTask(id: TTask["id"]) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: TTaskAnswer) => ensureDone(api.tasks({ id }).patch({ status })),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: taskKeys.sent }),
        queryClient.invalidateQueries({ queryKey: jobKeys.lists }),
      ]),
  });
}
