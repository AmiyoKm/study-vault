import { TASK_ANSWER } from "@/api/tasks/tasks.constants.ts";
import { toTaskDetail, toTaskTitle } from "@/api/tasks/tasks.helpers.ts";
import { Button } from "@/components/ui/button.tsx";
import type { ITaskCardProps } from "@/features/plan/components/task/TaskCard/TaskCard.interfaces.ts";

export function TaskCard({ task, error, isSaving, onAnswer }: ITaskCardProps) {
  const { personUrl, reason, draft, job } = task;
  const detail = toTaskDetail(task);
  const note = reason ?? job?.reason;
  return (
    <article className="bg-card flex min-w-0 flex-col gap-3 rounded-lg border p-3 text-sm">
      <div className="flex min-w-0 flex-col gap-1">
        <a
          href={personUrl ?? job?.url}
          target="_blank"
          rel="noopener"
          className="w-fit font-medium wrap-break-word underline-offset-4 hover:underline"
        >
          {toTaskTitle(task)}
        </a>
        {detail && <p className="text-muted-foreground text-xs">{detail}</p>}
      </div>
      {note && <p className="text-muted-foreground wrap-break-word">{note}</p>}
      {draft && (
        <p className="bg-muted rounded-md p-3 wrap-break-word whitespace-pre-wrap select-all">
          {draft}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={isSaving} onClick={() => onAnswer(TASK_ANSWER.DONE)}>
          Done
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={isSaving}
          onClick={() => onAnswer(TASK_ANSWER.LATER)}
        >
          Later
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={isSaving}
          onClick={() => onAnswer(TASK_ANSWER.SKIPPED)}
        >
          Skip
        </Button>
      </div>
      {error && (
        <output role="alert" className="text-destructive text-xs">
          {error}
        </output>
      )}
    </article>
  );
}
