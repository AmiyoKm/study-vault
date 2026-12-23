import { useSentTasks } from "@/api/tasks/tasks.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { Section } from "@/components/layout/Section/index.ts";
import { TaskContainer } from "@/features/plan/containers/task/TaskContainer/index.ts";

export function SentTasksContainer() {
  const query = useSentTasks();
  return (
    <QueryState query={query} errorTitle="Could not load the job tasks">
      {({ tasks }) =>
        tasks.length > 0 && (
          <Section title="Job tasks">
            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
              {tasks.map((task) => (
                <TaskContainer key={task.id} task={task} />
              ))}
            </div>
          </Section>
        )
      }
    </QueryState>
  );
}
