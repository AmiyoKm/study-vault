import { useQuery } from "@tanstack/react-query";

import { ensureOk } from "@/api/client/client.helpers.ts";
import { api } from "@/api/client/index.ts";
import { SENT_TASK_STATUS, TASK_PAGE_SIZE } from "@/api/tasks/tasks.constants.ts";
import { taskKeys } from "@/api/tasks/tasks.keys.ts";

export function useSentTasks() {
  return useQuery({
    queryKey: taskKeys.sent,
    queryFn: ({ signal }) =>
      ensureOk(
        api.tasks.get({
          query: { page: 1, pageSize: TASK_PAGE_SIZE, status: SENT_TASK_STATUS },
          fetch: { signal },
        }),
      ),
  });
}
