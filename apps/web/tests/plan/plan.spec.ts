import { describe, expect, test } from "bun:test";

import { BLOCK_KIND, BLOCK_STATUS } from "@/api/weeks/weeks.constants.ts";
import { toWeekNote } from "@/features/plan/containers/block/PlanContainer/PlanContainer.helpers.ts";
import {
  toJobSearch,
  toStatus,
  toStatusLabel,
} from "@/features/plan/containers/job/JobsContainer/JobsContainer.helpers.ts";

describe("job search", () => {
  test("keeps a known status and page", () => {
    expect(toJobSearch({ status: "applied", page: 2 })).toMatchObject({
      status: "applied",
      page: 2,
    });
  });

  test("drops a status that does not exist", () => {
    expect(toJobSearch({ status: "hired" }).status).toBeUndefined();
  });

  test("maps a status to its label and back", () => {
    expect(toStatusLabel(toStatus("Interview"))).toBe("Interview");
    expect(toStatus("")).toBeUndefined();
    expect(toStatusLabel(undefined)).toBe("");
  });
});

describe("week note", () => {
  const block = {
    id: 1,
    day: "2026-12-28",
    title: "Rate limiter",
    kind: BLOCK_KIND.SYSTEM_DESIGN,
    minutes: 60,
    slug: "rate-limiter",
    status: BLOCK_STATUS.PLANNED,
  };
  const week = {
    weekStart: "2026-12-28",
    today: "2026-12-28",
    blocks: [block, block, block],
    laterDays: [],
    plannedMinutes: 180,
  };

  test("counts finished blocks and their time", () => {
    expect(toWeekNote({ ...week, doneCount: 2, doneMinutes: 100 })).toBe(
      "2 of 3 done, 1 h 40 min of 3 h",
    );
  });

  test("shows zero minutes before the first block is done", () => {
    expect(toWeekNote({ ...week, doneCount: 0, doneMinutes: 0 })).toBe("0 of 3 done, 0 min of 3 h");
  });
});
