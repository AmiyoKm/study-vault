import { expect, test } from "bun:test";

import { toStudyDay } from "#api/modules/library/domain/card/card.helpers";

test("starts a study day at 04:00 in Dhaka", () => {
  const lateEvening = toStudyDay(Date.parse("2026-12-23T23:30:00+06:00"));

  expect(toStudyDay(Date.parse("2026-12-24T03:59:59+06:00"))).toBe(lateEvening);
  expect(toStudyDay(Date.parse("2026-12-24T04:00:00+06:00"))).toBe(lateEvening + 1);
});
