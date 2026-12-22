import { describe, expect, test } from "bun:test";

import {
  hasFilters,
  toLibrarySearch,
} from "@/features/library/containers/list/LibraryContainer/LibraryContainer.helpers.ts";

describe("toLibrarySearch", () => {
  test("keeps valid filters", () => {
    const search = { q: "group commit", topic: "Kafka", label: "queues", page: 2 };

    expect(toLibrarySearch(search)).toEqual(search);
  });

  test.each([0, -1, 1.5, 10_001, "6", null, {}])("drops the page %p", (page) => {
    expect(toLibrarySearch({ page }).page).toBeUndefined();
  });

  test("reads a number or a boolean in the search text as text", () => {
    expect(toLibrarySearch({ q: 206 }).q).toBe("206");
    expect(toLibrarySearch({ q: true }).q).toBe("true");
  });

  test.each([[""], ["   "], [null], [["a"]], [{ a: 1 }]])("drops the text %p", (q) => {
    expect(toLibrarySearch({ q }).q).toBeUndefined();
  });

  test("cuts text at the length that the API accepts", () => {
    expect(toLibrarySearch({ q: "a".repeat(300) }).q).toHaveLength(200);
  });
});

describe("hasFilters", () => {
  test("ignores the page", () => {
    expect(hasFilters({ page: 2 })).toBe(false);
  });

  test("is true when one filter is set", () => {
    expect(hasFilters({ topic: "Kafka" })).toBe(true);
  });
});
