import { describe, expect, test } from "bun:test";

import {
  filterAutocompleteOptions,
  mergeAutocompleteOptions,
  resolveAddedValue,
  toggleMultiValue,
  toSelectedList,
} from "@/components/form/AutocompleteField/AutocompleteField.helpers.ts";

function normalizeLabel(raw: string): string {
  return raw.replaceAll(",", "").trim().toLowerCase();
}

describe("mergeAutocompleteOptions", () => {
  test("appends selected values that are not in options without case duplicates", () => {
    expect(mergeAutocompleteOptions(["Kafka", "Redis"], ["redis", "Postgres", ""])).toEqual([
      "Kafka",
      "Redis",
      "Postgres",
    ]);
  });
});

describe("filterAutocompleteOptions", () => {
  test("filters case-insensitively and returns all when query is blank", () => {
    expect(filterAutocompleteOptions(["Kafka", "PostgreSQL"], "  ")).toEqual([
      "Kafka",
      "PostgreSQL",
    ]);
    expect(filterAutocompleteOptions(["Kafka", "PostgreSQL"], "sql")).toEqual(["PostgreSQL"]);
  });
});

describe("resolveAddedValue", () => {
  test("normalizes new values and reuses existing option casing on case-insensitive match", () => {
    expect(resolveAddedValue("  Queues, ", ["kafka"], normalizeLabel)).toBe("queues");
    expect(resolveAddedValue("kafka", ["Kafka"])).toBe("Kafka");
    expect(resolveAddedValue("   ", ["Kafka"])).toBeNull();
  });
});

describe("toggleMultiValue", () => {
  test("toggles values and respects maxItems", () => {
    expect(toggleMultiValue(["kafka"], "redis", 2)).toEqual(["kafka", "redis"]);
    expect(toggleMultiValue(["kafka", "redis"], "queues", 2)).toEqual(["kafka", "redis"]);
    expect(toggleMultiValue(["kafka", "redis"], "kafka", 2)).toEqual(["redis"]);
  });
});

describe("toSelectedList", () => {
  test("normalizes single and multi values to string arrays", () => {
    expect(toSelectedList("")).toEqual([]);
    expect(toSelectedList("Kafka")).toEqual(["Kafka"]);
    expect(toSelectedList(["kafka", "redis"])).toEqual(["kafka", "redis"]);
  });
});
