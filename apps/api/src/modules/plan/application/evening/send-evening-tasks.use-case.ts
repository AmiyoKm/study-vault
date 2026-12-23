import { sendAlert } from "#api/modules/plan/application/alert/send-alert.use-case";
import { changeJob } from "#api/modules/plan/application/job/change-job.use-case";
import { toTaskAlert } from "#api/modules/plan/domain/alert/alert.helpers";
import {
  EVENING_START_HOUR,
  FOLLOW_UPS_MAX,
  TASK_CANDIDATES_MAX,
} from "#api/modules/plan/domain/evening/evening.constants";
import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import type { IPlan } from "#api/modules/plan/domain/plan/plan.interfaces";
import type { ITask } from "#api/modules/plan/domain/task/task.interfaces";
import { toDhakaTime, toStudyDate } from "#api/shared/date/date.helpers";

export function sendEveningTasks(plan: IPlan) {
  const { evenings, links, tasks } = plan;
  const change = changeJob(plan);

  async function isReady({ job }: ITask, today: string, closedIds: Set<number>): Promise<boolean> {
    if (job?.status !== EJobStatus.FOUND) {
      return true;
    }
    if (closedIds.has(job.id)) {
      return false;
    }
    if (await links.isOpen(job.url)) {
      return true;
    }
    await change(job.id, today, EJobStatus.CLOSED);
    closedIds.add(job.id);
    return false;
  }

  async function findNextTask(today: string): Promise<ITask[]> {
    const closedIds = new Set<number>();
    for (const task of await tasks.findNext(today, TASK_CANDIDATES_MAX)) {
      if (await isReady(task, today, closedIds)) {
        return [task];
      }
    }
    return [];
  }

  return async (now: number): Promise<void> => {
    const today = toStudyDate(now);
    const evening = await evenings.open(today, toDhakaTime(today, EVENING_START_HOUR));
    if (evening.isSent || now < evening.sendAt) {
      return;
    }
    const nextTasks = await findNextTask(today);
    const chosen = [...(await tasks.findFollowUps(today, FOLLOW_UPS_MAX)), ...nextTasks];
    if (chosen.length === 0 || !(await evenings.claim(today, now))) {
      return;
    }
    if (!(await sendAlert(plan, toTaskAlert(chosen)))) {
      await evenings.release(today, now);
      return;
    }
    await evenings.finish(
      today,
      now,
      chosen.map(({ id }) => id),
    );
  };
}
