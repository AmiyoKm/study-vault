import { expect, test } from "bun:test";

import { ETheme } from "@/shared/theme/theme.enums.ts";
import { toTheme } from "@/shared/theme/theme.helpers.ts";

test("keeps a known theme", () => {
  expect(toTheme("dark")).toBe(ETheme.DARK);
});

test.each([null, "", "blue", 1])("reads %p as the system theme", (value) => {
  expect(toTheme(value)).toBe(ETheme.SYSTEM);
});
