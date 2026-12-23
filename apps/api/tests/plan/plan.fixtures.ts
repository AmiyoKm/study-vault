import { spyOn } from "bun:test";

import { EBlockKind } from "#api/modules/plan/domain/block/block.enums";
import { toWeekStart } from "#api/modules/plan/domain/day/day.helpers";
import type { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { type ETaskAnswer, ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { addDays, toStudyDate } from "#api/shared/date/date.helpers";
import { client, uploadChapter } from "#api-tests/library/library.fixtures";
import type { IBlockInput, IJobInput } from "#api-tests/plan/plan.interfaces";
import { testDatabase } from "#api-tests/setup/setup.fixtures";

export const today = toStudyDate(Date.now());
export const nextWeek = addDays(toWeekStart(today), 7);

export async function resetPlan(): Promise<void> {
  await testDatabase.batch([
    testDatabase.prepare("delete from study_blocks"),
    testDatabase.prepare("delete from tasks"),
    testDatabase.prepare("delete from jobs"),
    testDatabase.prepare("delete from evenings"),
    testDatabase.prepare("delete from push_subscriptions"),
  ]);
  await uploadChapter();
}

export function blockOn(day: string, block: Partial<IBlockInput> = {}): IBlockInput {
  return {
    day,
    title: "Design a rate limiter",
    kind: EBlockKind.SYSTEM_DESIGN,
    minutes: 60,
    slug: "queues",
    ...block,
  };
}

export function saveWeek(weekStart: string, blocks: IBlockInput[]) {
  return client.api.weeks({ weekStart }).put({ blocks });
}

export async function planNextWeek(...blocks: IBlockInput[]): Promise<number[]> {
  const { data } = await saveWeek(nextWeek, blocks);
  return data?.week.blocks.map(({ id }) => id) ?? [];
}

export function toJobUrl(name: string): string {
  return `https://jobs.example.com/${name}/1`;
}

export function jobAt(company: string, job: Partial<IJobInput> = {}): IJobInput {
  return {
    url: toJobUrl(company),
    company,
    role: "Backend Engineer",
    place: "Remote",
    salary: null,
    reason: "NestJS and Postgres",
    ...job,
  };
}

export async function addJobTasks(...companies: string[]): Promise<void> {
  await client.api.jobs.put({ jobs: companies.map((company) => jobAt(company)) });
  await client.api.tasks.post({
    tasks: companies.map((company) => ({ kind: ETaskKind.APPLY, jobUrl: toJobUrl(company) })),
  });
}

export function addPersonTask(
  name: string,
  jobUrl?: string,
  draft = `Hello ${name},\nhow do you test your queues?`,
) {
  return client.api.tasks.post({
    tasks: [
      {
        kind: ETaskKind.MESSAGE,
        personName: name,
        personRole: "Senior Engineer",
        personUrl: `https://people.example.com/${name}`,
        reason: "Same university",
        draft,
        ...(jobUrl && { jobUrl }),
      },
    ],
  });
}

export async function sendAllTasks(): Promise<void> {
  await testDatabase.prepare("update tasks set status = 'sent' where status = 'queued'").run();
}

export async function answerLastTask(status: ETaskAnswer) {
  await sendAllTasks();
  const [task] = await listTasks(ETaskStatus.SENT);
  return client.api.tasks({ id: task?.id ?? 0 }).patch({ status });
}

export async function changeJobStatus(status: EJobStatus): Promise<void> {
  const [job] = await listJobs();
  await client.api.jobs({ id: job?.id ?? 0 }).patch({ status });
}

export async function listTasks(status?: ETaskStatus) {
  const { data } = await client.api.tasks.get({
    query: { page: 1, pageSize: 50, ...(status && { status }) },
  });
  return data?.tasks ?? [];
}

export async function listJobs(status?: EJobStatus) {
  const { data } = await client.api.jobs.get({
    query: { page: 1, pageSize: 50, ...(status && { status }) },
  });
  return data?.jobs ?? [];
}

export function eveningAt(time: string, day = today): Date {
  return new Date(`${day}T${time}:00+06:00`);
}

export async function planSendTime(time: string): Promise<void> {
  await testDatabase
    .prepare("insert into evenings (day, send_at) values (?, ?)")
    .bind(today, eveningAt(time).getTime() / 1000)
    .run();
}

export async function readSendTime(day: string): Promise<number> {
  const row = await testDatabase
    .prepare("select send_at as sendAt from evenings where day = ?")
    .bind(day)
    .first<{ sendAt: number }>();
  return row?.sendAt ?? 0;
}

export function answerLinks(links: Record<string, Response | Error>): Request[] {
  const requests: Request[] = [];
  const send = globalThis.fetch;
  function answer(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    const request = new Request(String(input), init);
    const response = links[request.url];
    if (!response) {
      return send(request);
    }
    requests.push(request);
    if (response instanceof Error) {
      return Promise.reject(response);
    }
    return Promise.resolve(response.clone());
  }
  spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(answer, { preconnect: send.preconnect }),
  );
  return requests;
}
