import { useAnswerTask } from "@/api/tasks/tasks.mutations.ts";
import { TaskCard } from "@/features/plan/components/task/TaskCard/index.ts";
import type { ITaskContainerProps } from "@/features/plan/containers/task/TaskContainer/TaskContainer.interfaces.ts";
import { apiErrorMessage } from "@/shared/http/http.helpers.ts";
import { useSingleSubmit } from "@/shared/query/query.helpers.ts";

export function TaskContainer({ task }: ITaskContainerProps) {
  const { mutate, error, isPending } = useAnswerTask(task.id);
  const submit = useSingleSubmit(mutate);
  return (
    <TaskCard
      task={task}
      error={error && apiErrorMessage(error)}
      isSaving={isPending}
      onAnswer={submit}
    />
  );
}
