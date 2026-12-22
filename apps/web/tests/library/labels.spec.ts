import { describe, expect, test } from "bun:test";

import {
  appendPendingLabel,
  withNewLabel,
} from "@/features/library/components/item-form/LabelsField/LabelsField.helpers.ts";

describe("withNewLabel", () => {
  test("offers the typed text as a new label", () => {
    expect(withNewLabel(["kafka"], " Queues, ")).toEqual(["kafka", "queues"]);
  });

  test.each(["", "  ", ",", "KAFKA"])("adds nothing for %p", (text) => {
    expect(withNewLabel(["kafka"], text)).toEqual(["kafka"]);
  });
});

describe("appendPendingLabel", () => {
  test("appends normalized pending text when under the limit", () => {
    expect(appendPendingLabel(["kafka"], " Queues, ", 10)).toEqual(["kafka", "queues"]);
  });

  test("ignores empty, duplicate, or over-limit labels", () => {
    const current = ["kafka"];

    expect(appendPendingLabel(current, "  ", 10)).toBe(current);
    expect(appendPendingLabel(current, "KAFKA", 10)).toBe(current);
    expect(appendPendingLabel(current, "queues", 1)).toBe(current);
  });
});
