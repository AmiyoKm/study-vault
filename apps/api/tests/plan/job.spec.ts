import { beforeEach, describe, expect, test } from "bun:test";

import { addWorkDays } from "#api/modules/plan/domain/day/day.helpers";
import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { ETaskAnswer, ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { client } from "#api-tests/library/library.fixtures";
import {
  addJobTasks,
  addPersonTask,
  answerLastTask,
  jobAt,
  listJobs,
  listTasks,
  resetPlan,
  sendAllTasks,
  today,
  toJobUrl,
} from "#api-tests/plan/plan.fixtures";

beforeEach(resetPlan);

async function setStatus(status: EJobStatus) {
  const [job] = await listJobs();
  return client.api.jobs({ id: job?.id ?? 0 }).patch({ status });
}

describe("PUT /api/jobs", () => {
  test("adds a job and updates its text without a change of its status", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await setStatus(EJobStatus.INTERVIEW);
    await client.api.jobs.put({ jobs: [jobAt("acme", { role: "Platform Engineer" })] });

    expect(await listJobs()).toEqual([
      expect.objectContaining({
        company: "acme",
        role: "Platform Engineer",
        salary: null,
        status: "interview",
        appliedDay: null,
      }),
    ]);
  });

  test.each(["http://jobs.example.com/1", "javascript:alert(1)", "https://a b"])(
    "refuses the link %s",
    async (url) => {
      expect((await client.api.jobs.put({ jobs: [jobAt("acme", { url })] })).status).toBe(422);
    },
  );
});

test("lists jobs with pages and one status", async () => {
  await client.api.jobs.put({ jobs: [jobAt("one"), jobAt("two"), jobAt("three")] });
  await setStatus(EJobStatus.CLOSED);
  const { data } = await client.api.jobs.get({ query: { page: 2, pageSize: 2 } });

  expect(data).toMatchObject({ page: 2, pageSize: 2, total: 3 });
  expect(data?.jobs).toHaveLength(1);
  expect((await listJobs(EJobStatus.FOUND)).map(({ company }) => company)).toEqual(["two", "one"]);
});

describe("PATCH /api/jobs/:id", () => {
  test("starts one follow-up when the owner applied without the evening task", async () => {
    await addJobTasks("acme");
    await setStatus(EJobStatus.APPLIED);
    await setStatus(EJobStatus.APPLIED);

    expect(await listJobs()).toMatchObject([{ status: "applied", appliedDay: today }]);
    expect(await listTasks()).toMatchObject([
      { kind: ETaskKind.FOLLOW_UP, status: ETaskStatus.QUEUED, dueDay: addWorkDays(today, 3) },
      { kind: ETaskKind.APPLY, status: ETaskStatus.DONE },
    ]);
  });

  test("stops the follow-ups when the company replies", async () => {
    await addJobTasks("acme");
    await setStatus(EJobStatus.APPLIED);
    await setStatus(EJobStatus.REPLIED);

    expect(await listTasks(ETaskStatus.QUEUED)).toEqual([]);
    expect(await listJobs()).toMatchObject([{ status: "replied", appliedDay: today }]);
  });

  test("starts the follow-up again after a wrong status", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await setStatus(EJobStatus.APPLIED);
    await setStatus(EJobStatus.REPLIED);
    await setStatus(EJobStatus.APPLIED);

    expect(await listTasks(ETaskStatus.QUEUED)).toMatchObject([{ kind: ETaskKind.FOLLOW_UP }]);
  });

  test("keeps the follow-up of a person when the owner did not apply", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await addPersonTask("rima", toJobUrl("acme"));
    await answerLastTask(ETaskAnswer.DONE);
    await setStatus(EJobStatus.APPLIED);
    await setStatus(EJobStatus.FOUND);

    expect(await listTasks(ETaskStatus.QUEUED)).toMatchObject([{ personName: "rima" }]);
  });

  test("removes all open tasks of a closed job", async () => {
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));
    await addPersonTask("nabil");
    await sendAllTasks();
    await setStatus(EJobStatus.CLOSED);

    expect(await listTasks(ETaskStatus.SENT)).toMatchObject([{ personName: "nabil" }]);
  });

  test("clears the day when the owner did not apply", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await setStatus(EJobStatus.APPLIED);
    await setStatus(EJobStatus.FOUND);

    expect(await listJobs()).toMatchObject([{ status: "found", appliedDay: null }]);
    expect(await listTasks(ETaskStatus.QUEUED)).toEqual([]);
  });

  test("returns 404 for an unknown job", async () => {
    const { status } = await client.api.jobs({ id: 999_999 }).patch({ status: EJobStatus.CLOSED });

    expect(status).toBe(404);
  });
});
