import type { IAlert } from "#api/modules/plan/domain/alert/alert.interfaces";
import type { IWeek } from "#api/modules/plan/domain/block/block.interfaces";
import { toTaskDetail, toTaskTitle } from "#api/modules/plan/domain/task/task.helpers";
import type { ITask } from "#api/modules/plan/domain/task/task.interfaces";
import { formatDay, formatMinutes } from "#api/shared/date/date.helpers";

function toTaskText(task: ITask): string {
  const lines = [
    toTaskTitle(task),
    toTaskDetail(task),
    task.reason ?? task.job?.reason,
    task.personUrl ?? task.job?.url,
    task.draft && `\n${task.draft}`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function toTaskAlert(tasks: ITask[]): IAlert {
  const text = tasks.map(toTaskText).join("\n\n");
  const [task, ...others] = tasks;
  if (task && others.length === 0) {
    return { title: toTaskTitle(task), summary: toTaskDetail(task), text };
  }
  return {
    title: `${tasks.length} job tasks`,
    summary: tasks.map(toTaskTitle).join("\n"),
    text,
  };
}

export function toWeekAlert({ blocks, plannedMinutes }: IWeek): IAlert {
  const text = blocks
    .map(({ day, title, minutes }) => `${formatDay(day)}: ${title}, ${formatMinutes(minutes)}`)
    .join("\n");
  return { title: `Week plan: ${formatMinutes(plannedMinutes)}`, summary: text, text };
}
