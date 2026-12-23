import { beforeEach, describe, expect, test } from "bun:test";

import { addWorkDays } from "#api/modules/plan/domain/day/day.helpers";
import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { ETaskAnswer, ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { addDays } from "#api/shared/date/date.helpers";
import { client } from "#api-tests/library/library.fixtures";
import {
  addJobTasks,
  addPersonTask,
  answerLastTask,
  changeJobStatus,
  jobAt,
  listJobs,
  listTasks,
  resetPlan,
  sendAllTasks,
  today,
  toJobUrl,
} from "#api-tests/plan/plan.fixtures";

beforeEach(resetPlan);

describe("POST /api/tasks", () => {
  test("adds a job task and a person task one time", async () => {
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));
    await addJobTasks("acme");
    await addPersonTask("rima");

    expect(await listTasks()).toMatchObject([
      {
        kind: "message",
        status: "queued",
        personName: "rima",
        draft: "Hello rima,\nhow do you test your queues?",
        job: { company: "acme" },
      },
      { kind: "apply", personName: null, draft: null, job: { company: "acme", salary: null } },
    ]);
  });

  test("corrects the draft of a task that is not sent", async () => {
    await addPersonTask("rima");
    await addPersonTask("rima", undefined, "The correct draft");
    expect(await listTasks()).toMatchObject([{ draft: "The correct draft" }]);

    await sendAllTasks();
    await addPersonTask("rima", undefined, "Too late");
    expect(await listTasks()).toMatchObject([{ draft: "The correct draft" }]);
  });

  test("corrects the job of a person task that is not sent", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme"), jobAt("globex")] });
    await addPersonTask("rima", toJobUrl("acme"));
    await addPersonTask("rima", toJobUrl("globex"));

    expect(await listTasks()).toMatchObject([{ job: { company: "globex" } }]);
  });

  test("ignores an apply task for a job that has a result", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await changeJobStatus(EJobStatus.REPLIED);
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));

    expect(await listTasks()).toMatchObject([{ kind: "message" }]);
  });

  test("ignores all tasks for a closed job", async () => {
    await client.api.jobs.put({ jobs: [jobAt("acme")] });
    await changeJobStatus(EJobStatus.CLOSED);
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));

    expect(await listTasks()).toEqual([]);
  });

  test("refuses a job that is not in the list", async () => {
    const { status } = await client.api.tasks.post({
      tasks: [{ kind: ETaskKind.APPLY, jobUrl: toJobUrl("unknown") }],
    });

    expect(status).toBe(404);
  });
});

describe("PATCH /api/tasks/:id", () => {
  test("marks the job as applied and plans two follow-ups", async () => {
    await addJobTasks("acme");
    await answerLastTask(ETaskAnswer.DONE);

    expect(await listJobs()).toMatchObject([{ status: "applied", appliedDay: today }]);
    expect(await listTasks(ETaskStatus.QUEUED)).toMatchObject([
      { kind: "follow_up", dueDay: addWorkDays(today, 3), job: { company: "acme" } },
    ]);

    await answerLastTask(ETaskAnswer.DONE);
    expect(await listTasks(ETaskStatus.QUEUED)).toMatchObject([
      { kind: "follow_up", dueDay: addWorkDays(today, 4) },
    ]);

    await answerLastTask(ETaskAnswer.DONE);
    expect(await listTasks(ETaskStatus.QUEUED)).toEqual([]);
  });

  test("keeps the person in the follow-up of a message", async () => {
    await addPersonTask("rima");
    await answerLastTask(ETaskAnswer.DONE);

    expect(await listTasks(ETaskStatus.QUEUED)).toMatchObject([
      { kind: "follow_up", personName: "rima", personUrl: "https://people.example.com/rima" },
    ]);
  });

  test("plans no follow-up when the job has a reply", async () => {
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));
    await changeJobStatus(EJobStatus.REPLIED);
    await answerLastTask(ETaskAnswer.DONE);

    expect(await listTasks(ETaskStatus.QUEUED)).toEqual([]);
  });

  test("puts a task back for the next day", async () => {
    await addJobTasks("acme");
    await answerLastTask(ETaskAnswer.LATER);

    expect(await listTasks()).toMatchObject([
      { kind: "apply", status: "queued", dueDay: addDays(today, 1) },
    ]);
    expect(await listJobs()).toMatchObject([{ status: "found" }]);
  });

  test("ends the follow-ups when the owner skips one", async () => {
    await addPersonTask("rima");
    await answerLastTask(ETaskAnswer.DONE);
    await answerLastTask(ETaskAnswer.SKIPPED);

    expect(await listTasks(ETaskStatus.QUEUED)).toEqual([]);
  });

  test("accepts one answer from two clicks", async () => {
    await addJobTasks("acme");
    await sendAllTasks();
    const [task] = await listTasks();
    const answers = await Promise.all(
      [1, 2].map(() => client.api.tasks({ id: task?.id ?? 0 }).patch({ status: ETaskAnswer.DONE })),
    );

    expect(answers.map(({ status }) => status).toSorted((a, b) => a - b)).toEqual([204, 409]);
    expect(await listTasks(ETaskStatus.QUEUED)).toHaveLength(1);
  });

  test("refuses an answer before the evening message", async () => {
    await addJobTasks("acme");
    const [task] = await listTasks();
    const { status } = await client.api
      .tasks({ id: task?.id ?? 0 })
      .patch({ status: ETaskAnswer.DONE });

    expect(status).toBe(409);
  });

  test("returns 404 for an unknown task", async () => {
    const { status } = await client.api.tasks({ id: 999_999 }).patch({ status: ETaskAnswer.DONE });

    expect(status).toBe(404);
  });
});
