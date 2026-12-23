import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { EJobStatus } from "#api/modules/plan/domain/job/job.enums";
import { ETaskAnswer, ETaskKind, ETaskStatus } from "#api/modules/plan/domain/task/task.enums";
import { addDays } from "#api/shared/date/date.helpers";
import { holdNextEmail, scriptEmail } from "#api-tests/email/email.fixtures";
import { client } from "#api-tests/library/library.fixtures";
import {
  addJobTasks,
  addPersonTask,
  answerLastTask,
  answerLinks,
  changeJobStatus,
  eveningAt,
  jobAt,
  listJobs,
  listTasks,
  planSendTime,
  readSendTime,
  resetPlan,
  today,
  toJobUrl,
} from "#api-tests/plan/plan.fixtures";
import { TEST_RECIPIENT } from "#api-tests/setup/setup.constants";
import { runCron } from "#api-tests/setup/setup.fixtures";

beforeEach(resetPlan);
afterEach(() => mock.restore());

const lateEvening = eveningAt("23:55");
const openJob = { [toJobUrl("acme")]: new Response("The job") };

describe("the evening message", () => {
  test("has a random time between 20:00 and midnight", async () => {
    const days = Array.from({ length: 12 }, (_, index) => addDays(today, index));
    await Promise.all(days.map((day) => runCron(eveningAt("20:00", day))));
    const times = await Promise.all(days.map(readSendTime));
    const minutes = times.map(
      (time, index) => (time * 1000 - eveningAt("20:00", days[index]).getTime()) / 60_000,
    );

    expect(Math.min(...minutes)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...minutes)).toBeLessThanOrEqual(230);
    expect(new Set(minutes).size).toBeGreaterThan(3);
  });

  test("waits for the time of the day", async () => {
    const emails = scriptEmail();
    answerLinks(openJob);
    await addJobTasks("acme");
    await runCron(eveningAt("20:00"));
    const sendAt = (await readSendTime(today)) * 1000;
    scriptEmail();
    await runCron(new Date(sendAt - 60_000));
    expect(emails).toHaveLength(0);

    await runCron(new Date(sendAt));
    expect(await listTasks(ETaskStatus.SENT)).toHaveLength(1);
  });

  test("sends one job task and does not repeat it", async () => {
    const emails = scriptEmail();
    answerLinks(openJob);
    await addJobTasks("acme", "other");
    await runCron(lateEvening);
    await runCron(lateEvening);

    expect(emails).toHaveLength(1);
    expect(emails[0]).toMatchObject({ to: TEST_RECIPIENT, subject: "Apply to acme" });
    expect(emails[0]?.text).toBe(
      [
        "Apply to acme",
        "Backend Engineer, Remote",
        "NestJS and Postgres",
        toJobUrl("acme"),
        "",
        "https://learn.amiyokumar.xyz/plan",
      ].join("\n"),
    );
    expect(await listTasks(ETaskStatus.SENT)).toMatchObject([{ job: { company: "acme" } }]);
  });

  test("sends the draft of a person task", async () => {
    const emails = scriptEmail();
    await addPersonTask("rima");
    await runCron(lateEvening);

    expect(emails[0]?.subject).toBe("Message rima");
    expect(emails[0]?.text).toContain("Hello rima,\nhow do you test your queues?");
  });

  test.each([
    ["404", new Response(null, { status: 404 })],
    ["410", new Response(null, { status: 410 })],
  ])("closes a job with a %s link and sends the next task", async (_, response) => {
    const emails = scriptEmail();
    answerLinks({ [toJobUrl("acme")]: response });
    await addJobTasks("acme");
    await addPersonTask("rima");
    await runCron(lateEvening);

    expect(emails.map(({ subject }) => subject)).toEqual(["Message rima"]);
    expect(await listJobs(EJobStatus.CLOSED)).toMatchObject([{ company: "acme" }]);
  });

  test("closes a job when its link goes to the job list", async () => {
    answerLinks({
      [toJobUrl("acme")]: Response.redirect("https://jobs.example.com/acme"),
      "https://jobs.example.com/acme": new Response("All jobs"),
    });
    await addJobTasks("acme");
    await runCron(lateEvening);

    expect(await listJobs(EJobStatus.CLOSED)).toHaveLength(1);
  });

  test.each([
    ["is blocked", new Response(null, { status: 403 })],
    ["fails", new Error("Timeout")],
  ])("keeps a job when the link check %s", async (_, response) => {
    const emails = scriptEmail();
    answerLinks({ [toJobUrl("acme")]: response });
    await addJobTasks("acme");
    await runCron(lateEvening);

    expect(emails).toHaveLength(1);
  });

  test("sends a follow-up on its day together with the next task", async () => {
    const emails = scriptEmail();
    await addPersonTask("rima");
    await runCron(lateEvening);
    const [task] = await listTasks(ETaskStatus.SENT);
    await client.api.tasks({ id: task?.id ?? 0 }).patch({ status: ETaskAnswer.DONE });
    await runCron(eveningAt("23:55", addDays(today, 1)));
    expect(emails).toHaveLength(1);

    await addPersonTask("nabil");
    await runCron(eveningAt("23:55", addDays(today, 7)));

    expect(emails[1]?.subject).toBe("2 job tasks");
    expect(emails[1]?.text).toContain("Follow up with rima");
    expect(emails[1]?.text).toContain("Message nabil");
  });

  test("drops the follow-up of a job that closes in the same run", async () => {
    const emails = scriptEmail();
    answerLinks({ [toJobUrl("acme")]: new Response(null, { status: 404 }) });
    await addPersonTask("rima", toJobUrl("acme"));
    await answerLastTask(ETaskAnswer.DONE);
    await addJobTasks("acme");
    await addPersonTask("nabil");
    await runCron(eveningAt("23:55", addDays(today, 7)));

    expect(emails.map(({ subject }) => subject)).toEqual(["Message nabil"]);
  });

  test("drops all tasks of a job that closes in the same run", async () => {
    const emails = scriptEmail();
    const requests = answerLinks({ [toJobUrl("acme")]: new Response(null, { status: 404 }) });
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));
    await runCron(lateEvening);

    expect(requests).toHaveLength(1);
    expect(emails).toEqual([]);
  });

  test("keeps a job when its link goes to the home page of a different site", async () => {
    const emails = scriptEmail();
    answerLinks({
      [toJobUrl("acme")]: Response.redirect("https://login.example.org/"),
      "https://login.example.org/": new Response("Sign in"),
    });
    await addJobTasks("acme");
    await runCron(lateEvening);

    expect(emails).toHaveLength(1);
  });

  test("sends no message when there is no task", async () => {
    const emails = scriptEmail();
    await runCron(lateEvening);

    expect(emails).toEqual([]);
  });

  test("tries again after a failed email", async () => {
    const emails = scriptEmail(500);
    await addPersonTask("rima");
    await runCron(lateEvening);
    expect(await listTasks(ETaskStatus.SENT)).toEqual([]);

    await runCron(lateEvening);
    expect(emails).toHaveLength(1);
    expect(await listTasks(ETaskStatus.SENT)).toHaveLength(1);
  });

  test("sends one message when two runs start together", async () => {
    const emails = scriptEmail();
    await addPersonTask("rima");
    await addPersonTask("nabil");
    await Promise.all([runCron(lateEvening), runCron(lateEvening)]);

    expect(emails).toHaveLength(1);
    expect(await listTasks(ETaskStatus.SENT)).toHaveLength(1);
  });

  test("continues in the next run after a run that stopped", async () => {
    const emails = scriptEmail();
    const { received, released } = holdNextEmail();
    await planSendTime("21:00");
    await addPersonTask("rima");
    const stoppedRun = runCron(eveningAt("21:00"));
    await received.promise;
    expect(await listTasks(ETaskStatus.SENT)).toEqual([]);

    await runCron(eveningAt("21:05"));
    expect(await listTasks(ETaskStatus.SENT)).toHaveLength(1);

    released.resolve();
    await stoppedRun;
    await runCron(eveningAt("21:10"));
    expect(emails).toHaveLength(2);
  });

  test("keeps the status of an interview when the job link is gone", async () => {
    const emails = scriptEmail();
    answerLinks({ [toJobUrl("acme")]: new Response(null, { status: 404 }) });
    await addJobTasks("acme");
    await addPersonTask("rima", toJobUrl("acme"));
    await changeJobStatus(EJobStatus.INTERVIEW);
    await runCron(lateEvening);

    expect(emails.map(({ subject }) => subject)).toEqual(["Message rima"]);
    expect(await listJobs()).toMatchObject([{ status: "interview" }]);
  });

  test("keeps a job when its own link has the closed parameter", async () => {
    const url = `${toJobUrl("acme")}?error=none`;
    const emails = scriptEmail();
    answerLinks({ [url]: new Response("The job") });
    await client.api.jobs.put({ jobs: [jobAt("acme", { url })] });
    await client.api.tasks.post({ tasks: [{ kind: ETaskKind.APPLY, jobUrl: url }] });
    await runCron(lateEvening);

    expect(emails).toHaveLength(1);
  });
});
