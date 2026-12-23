import { beforeEach, describe, expect, test } from "bun:test";

import { getCurrentWeek } from "#api/modules/plan/application/block/get-current-week.use-case";
import { EBlockKind, EBlockStatus } from "#api/modules/plan/domain/block/block.enums";
import type { IBlockRepository } from "#api/modules/plan/domain/block/block.interfaces";
import { toWeekStart } from "#api/modules/plan/domain/day/day.helpers";
import { addDays } from "#api/shared/date/date.helpers";
import { scriptEmail } from "#api-tests/email/email.fixtures";
import { client } from "#api-tests/library/library.fixtures";
import {
  blockOn,
  nextWeek,
  planNextWeek,
  resetPlan,
  saveWeek,
  today,
} from "#api-tests/plan/plan.fixtures";

beforeEach(resetPlan);

function plannedWeeks(...weekStarts: string[]): IBlockRepository {
  return {
    findWeek: (weekStart) =>
      Promise.resolve(
        weekStarts
          .filter((start) => start === weekStart)
          .map((day) => ({ id: 1, status: EBlockStatus.PLANNED, ...blockOn(day) })),
      ),
    findById: () => Promise.resolve(null),
    replaceWeek: () => Promise.resolve(false),
    change: () => Promise.resolve(false),
  };
}

describe("PUT /api/weeks/:weekStart", () => {
  test("saves the blocks in the order of their days", async () => {
    const { data } = await saveWeek(nextWeek, [
      blockOn(addDays(nextWeek, 3), { title: "Two pointers", kind: EBlockKind.DSA, minutes: 45 }),
      blockOn(nextWeek),
    ]);

    expect(data?.week).toMatchObject({
      weekStart: nextWeek,
      doneCount: 0,
      doneMinutes: 0,
      plannedMinutes: 105,
      blocks: [
        {
          day: nextWeek,
          title: "Design a rate limiter",
          kind: "system_design",
          status: EBlockStatus.PLANNED,
        },
        { day: addDays(nextWeek, 3), title: "Two pointers", kind: "dsa", minutes: 45 },
      ],
    });
  });

  test("sends the plan by email", async () => {
    const emails = scriptEmail();
    const { data } = await saveWeek(nextWeek, [blockOn(nextWeek)]);

    expect(data?.isNotified).toBe(true);
    expect(emails).toHaveLength(1);
    expect(emails[0]?.text).toContain("Design a rate limiter");
  });

  test("saves the plan when the email fails", async () => {
    scriptEmail(500);
    const { data } = await saveWeek(nextWeek, [blockOn(nextWeek)]);

    expect(data?.isNotified).toBe(false);
    expect(data?.week.blocks).toHaveLength(1);
  });

  test("replaces a plan that has no result", async () => {
    await planNextWeek(blockOn(nextWeek), blockOn(addDays(nextWeek, 1)));
    const { data } = await saveWeek(nextWeek, [blockOn(addDays(nextWeek, 2), { title: "New" })]);

    expect(data?.week.blocks.map(({ title }) => title)).toEqual(["New"]);
  });

  test("keeps a plan that has a result", async () => {
    const [id = 0] = await planNextWeek(blockOn(nextWeek), blockOn(addDays(nextWeek, 1)));
    await client.api.blocks({ id }).patch({ status: EBlockStatus.DONE });

    expect((await saveWeek(nextWeek, [blockOn(nextWeek, { title: "New" })])).status).toBe(409);
    const { data } = await client.api.blocks({ id }).patch({ status: EBlockStatus.PLANNED });
    expect(data?.blocks.map(({ title }) => title)).toEqual([
      "Design a rate limiter",
      "Design a rate limiter",
    ]);
  });

  test.each([
    ["a start that is not a Monday", addDays(nextWeek, 1), [blockOn(addDays(nextWeek, 1))]],
    ["a block on Sunday", nextWeek, [blockOn(addDays(nextWeek, 6))]],
    ["a block in another week", nextWeek, [blockOn(addDays(nextWeek, 7))]],
    ["two blocks on one day", nextWeek, [blockOn(nextWeek), blockOn(nextWeek)]],
    [
      "more than 5 hours",
      nextWeek,
      [0, 1, 2].map((n) => blockOn(addDays(nextWeek, n), { minutes: 101 })),
    ],
    ["no blocks", nextWeek, []],
    ["a date that does not exist", nextWeek, [blockOn("2027-02-30")]],
    ["a block of 3 hours", nextWeek, [blockOn(nextWeek, { minutes: 180 })]],
    ["a title with a NUL byte", nextWeek, [blockOn(nextWeek, { title: "a\0b" })]],
  ])("refuses %s", async (_case, weekStart, blocks) => {
    expect((await saveWeek(weekStart, blocks)).status).toBe(422);
  });

  test("refuses a lesson that is not in the library", async () => {
    expect((await saveWeek(nextWeek, [blockOn(nextWeek, { slug: "unknown" })])).status).toBe(404);
  });
});

describe("GET /api/weeks/current", () => {
  test("returns this week", async () => {
    const weekStart = toWeekStart(today);
    await saveWeek(weekStart, [blockOn(weekStart, { title: "This week" })]);
    const { data } = await client.api.weeks.current.get();

    expect(data).toMatchObject({ weekStart, today, blocks: [{ title: "This week" }] });
  });

  test("shows the week that ends on Sunday when there is no next plan", async () => {
    const lastWeek = addDays(nextWeek, -7);
    const week = await getCurrentWeek({ blocks: plannedWeeks(lastWeek) }, addDays(nextWeek, -1));

    expect(week).toMatchObject({ weekStart: lastWeek, blocks: [{ day: lastWeek }] });
  });

  test("changes to the next week on Sunday when its plan is ready", async () => {
    const blocks = plannedWeeks(addDays(nextWeek, -7), nextWeek);
    const week = await getCurrentWeek({ blocks }, addDays(nextWeek, -1));

    expect(week).toMatchObject({ weekStart: nextWeek, blocks: [{ day: nextWeek }] });
  });

  test("returns an empty week when there is no plan", async () => {
    const { data } = await client.api.weeks.current.get();

    expect(data).toMatchObject({ weekStart: toWeekStart(today), blocks: [], plannedMinutes: 0 });
  });
});

describe("PATCH /api/blocks/:id", () => {
  test("counts a done block and not a skipped one", async () => {
    const [done = 0, skipped = 0] = await planNextWeek(
      blockOn(nextWeek, { minutes: 50 }),
      blockOn(addDays(nextWeek, 1)),
    );
    await client.api.blocks({ id: skipped }).patch({ status: EBlockStatus.SKIPPED });
    const { data } = await client.api.blocks({ id: done }).patch({ status: EBlockStatus.DONE });

    expect(data).toMatchObject({ doneCount: 1, doneMinutes: 50, plannedMinutes: 110 });
  });

  test("moves a block to a later day of its week", async () => {
    const [id = 0] = await planNextWeek(blockOn(nextWeek), blockOn(addDays(nextWeek, 1)));
    const day = addDays(nextWeek, 4);
    const { data } = await client.api.blocks({ id }).patch({ status: EBlockStatus.LATER, day });

    expect(data?.blocks.at(-1)).toMatchObject({ id, day, status: EBlockStatus.LATER });
  });

  test.each([
    ["Sunday", addDays(nextWeek, 6)],
    ["the next week", addDays(nextWeek, 7)],
    ["the week before", addDays(nextWeek, -1)],
  ])("refuses to move a block to %s", async (_case, day) => {
    const [id = 0] = await planNextWeek(blockOn(nextWeek));

    expect(
      (await client.api.blocks({ id }).patch({ status: EBlockStatus.LATER, day })).status,
    ).toBe(422);
  });

  test("changes a finished block only back to planned", async () => {
    const [id = 0] = await planNextWeek(blockOn(nextWeek));
    await client.api.blocks({ id }).patch({ status: EBlockStatus.DONE });

    expect((await client.api.blocks({ id }).patch({ status: EBlockStatus.SKIPPED })).status).toBe(
      409,
    );
    const { data } = await client.api.blocks({ id }).patch({ status: EBlockStatus.PLANNED });
    expect(data?.blocks[0]?.status).toBe(EBlockStatus.PLANNED);
  });

  test("returns 404 for an unknown block", async () => {
    expect(
      (await client.api.blocks({ id: 999_999 }).patch({ status: EBlockStatus.DONE })).status,
    ).toBe(404);
  });
});
