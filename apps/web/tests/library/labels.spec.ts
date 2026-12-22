import { describe, expect, test } from "bun:test";

import { withNewLabel } from "@/features/library/components/item-form/LabelsField/LabelsField.helpers.ts";

describe("withNewLabel", () => {
  test("offers the typed text as a new label", () => {
    expect(withNewLabel(["kafka"], " Queues, ")).toEqual(["kafka", "queues"]);
  });

  test.each(["", "  ", ",", "KAFKA"])("adds nothing for %p", (text) => {
    expect(withNewLabel(["kafka"], text)).toEqual(["kafka"]);
  });
});
