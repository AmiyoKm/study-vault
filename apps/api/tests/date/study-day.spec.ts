import { expect, test } from "bun:test";

import { formatMinutes, toStudyDate, toStudyDay } from "#api/shared/date/date.helpers";

test("starts a study day at 04:00 in Dhaka", () => {
  const lateEvening = toStudyDay(Date.parse("2026-12-23T23:30:00+06:00"));

  expect(toStudyDay(Date.parse("2026-12-24T03:59:59+06:00"))).toBe(lateEvening);
  expect(toStudyDay(Date.parse("2026-12-24T04:00:00+06:00"))).toBe(lateEvening + 1);
});

test("names the study day with the date in Dhaka", () => {
  expect(toStudyDate(Date.parse("2027-01-01T03:59:59+06:00"))).toBe("2026-12-31");
  expect(toStudyDate(Date.parse("2027-01-01T04:00:00+06:00"))).toBe("2027-01-01");
});

test("writes a length in hours and minutes", () => {
  expect(formatMinutes(0)).toBe("0 min");
  expect(formatMinutes(45)).toBe("45 min");
  expect(formatMinutes(120)).toBe("2 h");
  expect(formatMinutes(160)).toBe("2 h 40 min");
});
