import { expect, test } from "bun:test";

import { listLaterDays } from "#api/modules/plan/domain/block/block.helpers";
import { addWorkDays, toWeekStart } from "#api/modules/plan/domain/day/day.helpers";

test("starts a week on Monday", () => {
  expect(toWeekStart("2026-12-28")).toBe("2026-12-28");
  expect(toWeekStart("2027-01-03")).toBe("2026-12-28");
});

test("skips the weekend when it adds work days", () => {
  expect(addWorkDays("2026-12-30", 3)).toBe("2027-01-04");
  expect(addWorkDays("2027-01-02", 1)).toBe("2027-01-04");
});

test("offers the days from today to Saturday", () => {
  expect(listLaterDays("2026-12-28", "2026-12-31")).toEqual([
    "2026-12-31",
    "2027-01-01",
    "2027-01-02",
  ]);
  expect(listLaterDays("2026-12-28", "2027-01-03")).toEqual([]);
  expect(listLaterDays("2026-12-28", "2026-12-27")).toHaveLength(6);
});
